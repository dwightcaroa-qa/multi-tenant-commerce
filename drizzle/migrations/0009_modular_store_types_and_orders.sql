CREATE TABLE public.platform_modules (id text PRIMARY KEY, label text NOT NULL, description text NOT NULL DEFAULT '', sort integer NOT NULL DEFAULT 0);
CREATE TABLE public.store_types (id text PRIMARY KEY, label text NOT NULL, modules jsonb NOT NULL DEFAULT '{}'::jsonb, sort integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.platform_modules, public.store_types TO anon, authenticated;
GRANT ALL ON public.platform_modules, public.store_types TO service_role;
ALTER TABLE public.platform_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_modules ON public.platform_modules FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY read_types ON public.store_types FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.platform_modules VALUES
('piezas_unicas','Piezas únicas','Estado Disponible/Reservado/Vendido y condición del producto',1),
('variantes','Variantes y stock','Tallas, colores u otras opciones con stock propio',2),
('atributos','Atributos personalizados','Ficha técnica y filtros con campos propios',3),
('opciones','Opciones y extras','Grupos de opciones, extras con costo y notas del pedido',4),
('disponibilidad','Disponibilidad simple','Disponible hoy / Agotado y horario de atención',5),
('entrega','Entrega','Retiro en tienda y despacho por zonas',6),
('fotos','Múltiples fotos','Hasta 6 fotos por producto con galería',7),
('guia_tallas','Guía de tallas','Imagen o tabla de tallas de la tienda',8),
('filtros','Filtros y orden','Filtros por precio, atributos y variantes',9);
INSERT INTO public.store_types VALUES
('calzado_usado','Calzado/ropa usada','{"piezas_unicas":{"enabled":true},"variantes":{"enabled":true,"axes":["talla"]},"fotos":{"enabled":true},"filtros":{"enabled":true}}',1),
('ropa_nueva','Ropa nueva','{"variantes":{"enabled":true,"axes":["talla","color"]},"fotos":{"enabled":true},"guia_tallas":{"enabled":true},"filtros":{"enabled":true}}',2),
('tecnologia','Tecnología','{"variantes":{"enabled":false},"atributos":{"enabled":true,"fields":["Marca","Modelo","Garantía","Condición"]},"fotos":{"enabled":true},"filtros":{"enabled":true}}',3),
('comida','Comida','{"opciones":{"enabled":true},"disponibilidad":{"enabled":true},"entrega":{"enabled":true},"fotos":{"enabled":true}}',4),
('otro','Otro','{"variantes":{"enabled":true},"fotos":{"enabled":true},"filtros":{"enabled":true}}',5);

ALTER TABLE public.stores ADD COLUMN store_type text NOT NULL DEFAULT 'otro' REFERENCES public.store_types(id), ADD COLUMN modules jsonb NOT NULL DEFAULT '{}'::jsonb;
UPDATE public.stores SET store_type='calzado_usado', modules=(SELECT modules FROM public.store_types WHERE id='calzado_usado') WHERE slug='segundo-paso';
UPDATE public.stores SET modules=(SELECT modules FROM public.store_types WHERE id='otro') WHERE slug<>'segundo-paso';

CREATE OR REPLACE FUNCTION public.guard_store_access_status() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
 IF NOT public.is_master() AND ((TG_OP='INSERT' AND NEW.admin_access_suspended) OR (TG_OP='UPDATE' AND (NEW.admin_access_suspended IS DISTINCT FROM OLD.admin_access_suspended OR NEW.store_type IS DISTINCT FROM OLD.store_type OR NEW.modules IS DISTINCT FROM OLD.modules))) THEN
  RAISE EXCEPTION 'Solo el maestro puede cambiar el acceso, el tipo de tienda o los módulos';
 END IF; RETURN NEW; END $$;

CREATE OR REPLACE FUNCTION public.provision_typed_store(store_name text, store_slug text, admin_email text, contact_phone text, type_id text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE target uuid; tpl jsonb;
BEGIN
 SELECT modules INTO tpl FROM public.store_types WHERE id=type_id;
 IF tpl IS NULL THEN RAISE EXCEPTION 'Tipo de tienda inválido'; END IF;
 target := public.provision_store(store_name, store_slug, admin_email, contact_phone);
 UPDATE public.stores SET store_type=type_id, modules=tpl WHERE id=target;
 RETURN target;
END $$;

CREATE OR REPLACE FUNCTION public.master_set_store_modules(target uuid, type_id text, module_config jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF NOT public.is_master() THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.store_types WHERE id=type_id) OR jsonb_typeof(module_config)<>'object' OR EXISTS (SELECT 1 FROM jsonb_object_keys(module_config) k WHERE k NOT IN (SELECT id FROM public.platform_modules)) THEN RAISE EXCEPTION 'Configuración inválida'; END IF;
 UPDATE public.stores SET store_type=type_id, modules=module_config WHERE id=target;
END $$;

ALTER TABLE public.store_products ADD COLUMN status text NOT NULL DEFAULT 'disponible' CHECK (status IN ('disponible','reservado','vendido')), ADD COLUMN reserved integer NOT NULL DEFAULT 0 CHECK (reserved >= 0);
ALTER TABLE public.store_products ADD CONSTRAINT store_products_reserved_le_stock CHECK (reserved <= stock);

CREATE TABLE public.store_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 store_id uuid NOT NULL REFERENCES public.stores(id),
 number integer NOT NULL,
 customer_name text NOT NULL,
 customer_phone text NOT NULL,
 items jsonb NOT NULL,
 delivery jsonb NOT NULL DEFAULT '{}'::jsonb,
 notes text NOT NULL DEFAULT '',
 total integer NOT NULL,
 status text NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente','pagado','entregado','cancelado')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (store_id, number)
);
GRANT SELECT ON public.store_orders TO authenticated;
GRANT ALL ON public.store_orders TO service_role;
ALTER TABLE public.store_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_orders ON public.store_orders FOR SELECT TO authenticated USING (public.manages_store(store_id));
CREATE INDEX store_orders_store_status ON public.store_orders(store_id, status, created_at DESC);

CREATE OR REPLACE FUNCTION public.create_store_order(target uuid, buyer_name text, buyer_phone text, order_items jsonb, order_notes text DEFAULT '') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE it jsonb; p public.store_products; q integer; lines jsonb := '[]'::jsonb; sum integer := 0; n integer; oid uuid;
BEGIN
 IF length(trim(coalesce(buyer_name,''))) NOT BETWEEN 1 AND 80 OR coalesce(buyer_phone,'') !~ '^[0-9]{8,15}$' OR length(coalesce(order_notes,''))>500 THEN RAISE EXCEPTION 'Revisa tu nombre y WhatsApp'; END IF;
 IF jsonb_typeof(order_items)<>'array' OR jsonb_array_length(order_items) NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'Pedido inválido'; END IF;
 PERFORM 1 FROM public.stores WHERE id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tienda no disponible'; END IF;
 FOR it IN SELECT * FROM jsonb_array_elements(order_items) LOOP
  q := (it->>'qty')::integer;
  IF q IS NULL OR q NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Cantidad inválida'; END IF;
  SELECT * INTO p FROM public.store_products WHERE store_id=target AND id=it->>'product_id' AND NOT deleted FOR UPDATE;
  IF NOT FOUND OR p.status='vendido' OR p.stock - p.reserved < q THEN RAISE EXCEPTION 'Sin stock suficiente: %', coalesce(nullif(trim(p.brand||' '||p.model),''),'producto'); END IF;
  UPDATE public.store_products SET reserved=reserved+q, status=CASE WHEN status='disponible' AND stock-reserved-q<=0 THEN 'reservado' ELSE status END WHERE store_id=target AND id=p.id;
  lines := lines || jsonb_build_object('product_id',p.id,'name',trim(p.brand||' '||p.model),'variant',p.size,'condition',p.condition,'qty',q,'unit_price',p.price);
  sum := sum + q*p.price;
 END LOOP;
 SELECT coalesce(max(number),0)+1 INTO n FROM public.store_orders WHERE store_id=target;
 INSERT INTO public.store_orders(store_id,number,customer_name,customer_phone,items,notes,total) VALUES(target,n,trim(buyer_name),buyer_phone,lines,trim(coalesce(order_notes,'')),sum) RETURNING id INTO oid;
 RETURN jsonb_build_object('id',oid,'number',n,'items',lines,'total',sum);
END $$;
REVOKE ALL ON FUNCTION public.create_store_order(uuid,text,text,jsonb,text) FROM public;
GRANT EXECUTE ON FUNCTION public.create_store_order(uuid,text,text,jsonb,text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.set_store_order_status(target uuid, order_id uuid, new_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o public.store_orders; it jsonb; q integer; pid text;
BEGIN
 IF NOT public.manages_store(target) THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 SELECT * INTO o FROM public.store_orders WHERE id=order_id AND store_id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pedido no encontrado'; END IF;
 IF NOT ((o.status='pendiente' AND new_status IN ('pagado','cancelado')) OR (o.status='pagado' AND new_status IN ('entregado','cancelado'))) THEN RAISE EXCEPTION 'Cambio de estado no permitido'; END IF;
 FOR it IN SELECT * FROM jsonb_array_elements(o.items) LOOP
  q := (it->>'qty')::integer; pid := it->>'product_id';
  IF o.status='pendiente' AND new_status='pagado' THEN
   UPDATE public.store_products SET reserved=greatest(reserved-q,0), stock=greatest(stock-q,0), sold=sold+q, last_sold_at=now(), status=CASE WHEN stock-q<=0 THEN 'vendido' ELSE status END WHERE store_id=target AND id=pid;
   INSERT INTO public.store_sales(store_id,product_id,product_name,quantity,unit_price) VALUES(target,pid,it->>'name',q,(it->>'unit_price')::integer);
  ELSIF o.status='pendiente' AND new_status='cancelado' THEN
   UPDATE public.store_products SET reserved=greatest(reserved-q,0), status=CASE WHEN status='reservado' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
  ELSIF o.status='pagado' AND new_status='cancelado' THEN
   UPDATE public.store_products SET stock=stock+q, sold=greatest(sold-q,0), status=CASE WHEN status='vendido' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
   INSERT INTO public.store_sales(store_id,product_id,product_name,quantity,unit_price) VALUES(target,pid,it->>'name',-q,(it->>'unit_price')::integer);
  END IF;
 END LOOP;
 UPDATE public.store_orders SET status=new_status, updated_at=now() WHERE id=order_id;
END $$;
REVOKE ALL ON FUNCTION public.set_store_order_status(uuid,uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_store_order_status(uuid,uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.master_set_store_modules(uuid,text,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.master_set_store_modules(uuid,text,jsonb) TO authenticated;
REVOKE ALL ON FUNCTION public.provision_typed_store(text,text,text,text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.provision_typed_store(text,text,text,text,text) TO authenticated;