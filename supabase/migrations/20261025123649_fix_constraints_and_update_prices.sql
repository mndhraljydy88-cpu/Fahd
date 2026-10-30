ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_check;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_unit_price_chk;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_total_chk;

UPDATE public.nfc_orders SET unit_price = 49 WHERE unit_price IN (50, 60, 80);
UPDATE public.nfc_orders SET total_price = quantity * unit_price - discount;

ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_unit_price_chk CHECK (unit_price IN (49, 69));
ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_total_chk CHECK (total_price = quantity * unit_price - discount);
