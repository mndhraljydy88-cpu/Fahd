/*
# Update NFC orders for multi-product support and bulk discount

1. Modified Tables
- `nfc_orders`
  - Remove old CHECK constraints on unit_price and total_price
  - Add `product_id` column (integer, identifies which product was ordered)
  - Add `discount` column (integer, discount amount in SAR, defaults to 0)
  - Add new CHECK constraints for variable prices and discount logic

2. Security
- Keep existing RLS policies, update INSERT/UPDATE WITH CHECK for new logic.

3. Important Notes
- Product IDs: 1 = 80 SAR, 2 = 50 SAR, 3 = 60 SAR, 4 = 50 SAR
- Bulk discount: 20% off when quantity >= 3
*/

ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_unit_price_check;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_total_price_check;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_quantity_check;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_quantity_chk;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_unit_price_chk;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_discount_chk;
ALTER TABLE public.nfc_orders DROP CONSTRAINT IF EXISTS nfc_orders_total_chk;

ALTER TABLE public.nfc_orders ADD COLUMN IF NOT EXISTS product_id integer NOT NULL DEFAULT 1;
ALTER TABLE public.nfc_orders ADD COLUMN IF NOT EXISTS discount integer NOT NULL DEFAULT 0;

ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_quantity_chk CHECK (quantity > 0 AND quantity <= 99);
ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_unit_price_chk CHECK (unit_price IN (50, 60, 80));
ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_discount_chk CHECK (discount >= 0 AND discount <= quantity * unit_price);
ALTER TABLE public.nfc_orders ADD CONSTRAINT nfc_orders_total_chk CHECK (total_price = quantity * unit_price - discount);

DROP POLICY IF EXISTS "Public can create NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can create NFC orders" ON public.nfc_orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    quantity > 0 AND quantity <= 99
    AND unit_price IN (50, 60, 80)
    AND discount >= 0 AND discount <= quantity * unit_price
    AND total_price = quantity * unit_price - discount
  );

DROP POLICY IF EXISTS "Public can update NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can update NFC orders" ON public.nfc_orders FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (
    quantity > 0 AND quantity <= 99
    AND unit_price IN (50, 60, 80)
    AND discount >= 0 AND discount <= quantity * unit_price
    AND total_price = quantity * unit_price - discount
  );
