ALTER TABLE public.store_products ADD COLUMN variants jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN images jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.stores ADD COLUMN product_fields jsonb NOT NULL DEFAULT '[]'::jsonb;
UPDATE public.stores s SET product_fields = coalesce(s.modules->'atributos'->'fields','[]'::jsonb);

CREATE OR REPLACE FUNCTION public.normalize_store_product() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE e jsonb; oldv jsonb; out jsonb := '[]'::jsonb; rpc boolean := coalesce(current_setting('app.stock_rpc', true),'')='1'; r integer; st integer;
BEGIN
 IF jsonb_typeof(NEW.variants)<>'array' OR jsonb_array_length(NEW.variants)>50 THEN RAISE EXCEPTION 'Variantes inválidas'; END IF;
 IF jsonb_typeof(NEW.images)<>'array' OR jsonb_array_length(NEW.images)>6 THEN RAISE EXCEPTION 'Máximo 6 fotos por producto'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.images) i WHERE jsonb_typeof(i)<>'string' OR i#>>'{}' NOT LIKE NEW.store_id::text||'/%') THEN RAISE EXCEPTION 'Foto inválida'; END IF;
 IF jsonb_typeof(NEW.attributes)<>'object' OR (SELECT count(*) FROM jsonb_object_keys(NEW.attributes))>30 OR EXISTS (SELECT 1 FROM jsonb_each(NEW.attributes) a WHERE jsonb_typeof(a.value)<>'string' OR length(a.value#>>'{}')>200 OR length(a.key)>60) THEN RAISE EXCEPTION 'Atributos inválidos'; END IF;
 IF TG_OP='UPDATE' THEN oldv := OLD.variants; ELSE oldv := '[]'::jsonb; END IF;
 FOR e IN SELECT * FROM jsonb_array_elements(NEW.variants) LOOP
  IF jsonb_typeof(e)<>'object' OR coalesce(e->>'id','')='' OR length(coalesce(e->>'label',''))  NOT BETWEEN 1 AND 120 OR jsonb_typeof(e->'stock')<>'number' OR (e->>'stock')::numeric<0 OR (e ? 'price' AND jsonb_typeof(e->'price') NOT IN ('number','null')) THEN RAISE EXCEPTION 'Variante inválida'; END IF;
  st := (e->>'stock')::integer;
  IF rpc THEN r := coalesce((e->>'reserved')::integer,0);
  ELSE SELECT coalesce((o->>'reserved')::integer,0) INTO r FROM jsonb_array_elements(oldv) o WHERE o->>'id'=e->>'id'; r := coalesce(r,0); END IF;
  IF r>st THEN RAISE EXCEPTION 'La variante % tiene unidades reservadas en pedidos pendientes', e->>'label'; END IF;
  out := out || jsonb_build_object('id',e->>'id','label',trim(e->>'label'),'options',coalesce(e->'options','{}'::jsonb),'stock',st,'reserved',r,'price',CASE WHEN jsonb_typeof(e->'price')='number' THEN to_jsonb((e->>'price')::integer) ELSE 'null'::jsonb END);
 END LOOP;
 NEW.variants := out;
 IF NOT rpc AND TG_OP='UPDATE' THEN NEW.reserved := OLD.reserved; END IF;
 IF jsonb_array_length(out)>0 THEN
  SELECT sum((v->>'stock')::integer), sum((v->>'reserved')::integer) INTO NEW.stock, NEW.reserved FROM jsonb_array_elements(out) v;
 END IF;
 IF NEW.reserved>NEW.stock THEN RAISE EXCEPTION 'El producto tiene unidades reservadas en pedidos pendientes'; END IF;
 IF NEW.images <> '[]'::jsonb AND NEW.image='' THEN NEW.image := NEW.images->>0; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER normalize_store_product BEFORE INSERT OR UPDATE ON public.store_products FOR EACH ROW EXECUTE FUNCTION public.normalize_store_product();

CREATE OR REPLACE FUNCTION public.adjust_variant(v jsonb, vid text, dstock integer, dres integer) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
 SELECT coalesce(jsonb_agg(CASE WHEN e->>'id'=vid THEN e || jsonb_build_object('stock',greatest((e->>'stock')::integer+dstock,0),'reserved',greatest(coalesce((e->>'reserved')::integer,0)+dres,0)) ELSE e END ORDER BY o),'[]'::jsonb) FROM jsonb_array_elements(v) WITH ORDINALITY t(e,o)
$$;

CREATE OR REPLACE FUNCTION public.create_store_order(target uuid, buyer_name text, buyer_phone text, order_items jsonb, order_notes text DEFAULT '') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE it jsonb; p public.store_products; v jsonb; q integer; price integer; lines jsonb := '[]'::jsonb; sum integer := 0; n integer; oid uuid; vid text;
BEGIN
 PERFORM set_config('app.stock_rpc','1',true);
 IF length(trim(coalesce(buyer_name,''))) NOT BETWEEN 1 AND 80 OR coalesce(buyer_phone,'') !~ '^[0-9]{8,15}$' OR length(coalesce(order_notes,''))>500 THEN RAISE EXCEPTION 'Revisa tu nombre y WhatsApp'; END IF;
 IF jsonb_typeof(order_items)<>'array' OR jsonb_array_length(order_items) NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'Pedido inválido'; END IF;
 PERFORM 1 FROM public.stores WHERE id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tienda no disponible'; END IF;
 FOR it IN SELECT * FROM jsonb_array_elements(order_items) LOOP
  q := (it->>'qty')::integer; vid := nullif(it->>'variant_id','');
  IF q IS NULL OR q NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Cantidad inválida'; END IF;
  SELECT * INTO p FROM public.store_products WHERE store_id=target AND id=it->>'product_id' AND NOT deleted FOR UPDATE;
  IF NOT FOUND OR p.status='vendido' THEN RAISE EXCEPTION 'Sin stock suficiente: producto'; END IF;
  v := NULL;
  IF jsonb_array_length(p.variants)>0 THEN
   SELECT e INTO v FROM jsonb_array_elements(p.variants) e WHERE e->>'id'=vid;
   IF v IS NULL THEN RAISE EXCEPTION 'Elige una opción de %', trim(p.brand||' '||p.model); END IF;
   IF (v->>'stock')::integer-(v->>'reserved')::integer < q THEN RAISE EXCEPTION 'Sin stock suficiente: % (%)', trim(p.brand||' '||p.model), v->>'label'; END IF;
   UPDATE public.store_products SET variants=public.adjust_variant(variants,vid,0,q) WHERE store_id=target AND id=p.id;
   price := coalesce((v->>'price')::integer, p.price);
  ELSE
   IF p.stock - p.reserved < q THEN RAISE EXCEPTION 'Sin stock suficiente: %', trim(p.brand||' '||p.model); END IF;
   UPDATE public.store_products SET reserved=reserved+q, status=CASE WHEN status='disponible' AND stock-reserved-q<=0 THEN 'reservado' ELSE status END WHERE store_id=target AND id=p.id;
   price := p.price;
  END IF;
  lines := lines || jsonb_build_object('product_id',p.id,'variant_id',vid,'name',trim(p.brand||' '||p.model),'variant',coalesce(v->>'label',p.size),'condition',p.condition,'qty',q,'unit_price',price);
  sum := sum + q*price;
 END LOOP;
 SELECT coalesce(max(number),0)+1 INTO n FROM public.store_orders WHERE store_id=target;
 INSERT INTO public.store_orders(store_id,number,customer_name,customer_phone,items,notes,total) VALUES(target,n,trim(buyer_name),buyer_phone,lines,trim(coalesce(order_notes,'')),sum) RETURNING id INTO oid;
 RETURN jsonb_build_object('id',oid,'number',n,'items',lines,'total',sum);
END $$;

CREATE OR REPLACE FUNCTION public.set_store_order_status(target uuid, order_id uuid, new_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o public.store_orders; it jsonb; q integer; pid text; vid text;
BEGIN
 PERFORM set_config('app.stock_rpc','1',true);
 IF NOT public.manages_store(target) THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 SELECT * INTO o FROM public.store_orders s WHERE s.id=set_store_order_status.order_id AND s.store_id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pedido no encontrado'; END IF;
 IF NOT ((o.status='pendiente' AND new_status IN ('pagado','cancelado')) OR (o.status='pagado' AND new_status IN ('entregado','cancelado'))) THEN RAISE EXCEPTION 'Cambio de estado no permitido'; END IF;
 FOR it IN SELECT * FROM jsonb_array_elements(o.items) LOOP
  q := (it->>'qty')::integer; pid := it->>'product_id'; vid := nullif(it->>'variant_id','');
  IF vid IS NOT NULL THEN
   IF o.status='pendiente' AND new_status='pagado' THEN
    UPDATE public.store_products SET variants=public.adjust_variant(variants,vid,-q,-q), sold=sold+q, last_sold_at=now() WHERE store_id=target AND id=pid;
   ELSIF o.status='pendiente' AND new_status='cancelado' THEN
    UPDATE public.store_products SET variants=public.adjust_variant(variants,vid,0,-q) WHERE store_id=target AND id=pid;
   ELSIF o.status='pagado' AND new_status='cancelado' THEN
    UPDATE public.store_products SET variants=public.adjust_variant(variants,vid,q,0), sold=greatest(sold-q,0) WHERE store_id=target AND id=pid;
   END IF;
  ELSE
   IF o.status='pendiente' AND new_status='pagado' THEN
    UPDATE public.store_products SET reserved=greatest(reserved-q,0), stock=greatest(stock-q,0), sold=sold+q, last_sold_at=now(), status=CASE WHEN stock-q<=0 THEN 'vendido' ELSE status END WHERE store_id=target AND id=pid;
   ELSIF o.status='pendiente' AND new_status='cancelado' THEN
    UPDATE public.store_products SET reserved=greatest(reserved-q,0), status=CASE WHEN status='reservado' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
   ELSIF o.status='pagado' AND new_status='cancelado' THEN
    UPDATE public.store_products SET stock=stock+q, sold=greatest(sold-q,0), status=CASE WHEN status='vendido' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
   END IF;
  END IF;
  IF o.status='pendiente' AND new_status='pagado' THEN
   INSERT INTO public.store_sales(store_id,product_id,product_name,quantity,unit_price,order_id) VALUES(target,pid,trim((it->>'name')||CASE WHEN vid IS NOT NULL THEN ' · '||(it->>'variant') ELSE '' END),q,(it->>'unit_price')::integer,o.id);
  END IF;
 END LOOP;
 IF o.status='pagado' AND new_status='cancelado' THEN DELETE FROM public.store_sales s WHERE s.order_id=o.id; END IF;
 UPDATE public.store_orders s SET status=new_status, updated_at=now() WHERE s.id=o.id;
END $$;