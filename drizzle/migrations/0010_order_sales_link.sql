ALTER TABLE public.store_sales ADD COLUMN order_id uuid REFERENCES public.store_orders(id);
CREATE OR REPLACE FUNCTION public.set_store_order_status(target uuid, order_id uuid, new_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o public.store_orders; it jsonb; q integer; pid text;
BEGIN
 IF NOT public.manages_store(target) THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 SELECT * INTO o FROM public.store_orders s WHERE s.id=set_store_order_status.order_id AND s.store_id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pedido no encontrado'; END IF;
 IF NOT ((o.status='pendiente' AND new_status IN ('pagado','cancelado')) OR (o.status='pagado' AND new_status IN ('entregado','cancelado'))) THEN RAISE EXCEPTION 'Cambio de estado no permitido'; END IF;
 FOR it IN SELECT * FROM jsonb_array_elements(o.items) LOOP
  q := (it->>'qty')::integer; pid := it->>'product_id';
  IF o.status='pendiente' AND new_status='pagado' THEN
   UPDATE public.store_products SET reserved=greatest(reserved-q,0), stock=greatest(stock-q,0), sold=sold+q, last_sold_at=now(), status=CASE WHEN stock-q<=0 THEN 'vendido' ELSE status END WHERE store_id=target AND id=pid;
   INSERT INTO public.store_sales(store_id,product_id,product_name,quantity,unit_price,order_id) VALUES(target,pid,it->>'name',q,(it->>'unit_price')::integer,o.id);
  ELSIF o.status='pendiente' AND new_status='cancelado' THEN
   UPDATE public.store_products SET reserved=greatest(reserved-q,0), status=CASE WHEN status='reservado' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
  ELSIF o.status='pagado' AND new_status='cancelado' THEN
   UPDATE public.store_products SET stock=stock+q, sold=greatest(sold-q,0), status=CASE WHEN status='vendido' THEN 'disponible' ELSE status END WHERE store_id=target AND id=pid;
  END IF;
 END LOOP;
 IF o.status='pagado' AND new_status='cancelado' THEN DELETE FROM public.store_sales s WHERE s.order_id=o.id; END IF;
 UPDATE public.store_orders s SET status=new_status, updated_at=now() WHERE s.id=o.id;
END $$;