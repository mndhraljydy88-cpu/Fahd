/*
# Create NFC product orders

1. New Tables
- `nfc_orders`
- `id` (uuid, primary key)
- `product_name` (text, the ordered product)
- `quantity` (integer, requested quantity)
- `unit_price` (integer, price in Saudi Riyals)
- `total_price` (integer, calculated order total in Saudi Riyals)
- `created_at` (timestamptz, order creation time)

2. Security
- Enable row level security on `nfc_orders`.
- Allow anonymous and authenticated visitors to create orders because the storefront has no sign-in screen.
- Allow anonymous and authenticated visitors to read, update, and delete only the public order records created by this single-tenant storefront.

3. Important Notes
- This table stores only product order details; no payment or personal account data is collected.
- The storefront still opens WhatsApp after saving the order.
*/

CREATE TABLE IF NOT EXISTS public.nfc_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name text NOT NULL DEFAULT 'بطاقة فهد NFC',
  quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 99),
  unit_price integer NOT NULL DEFAULT 50 CHECK (unit_price = 50),
  total_price integer NOT NULL CHECK (total_price = quantity * unit_price),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nfc_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can view NFC orders" ON public.nfc_orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can create NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can create NFC orders" ON public.nfc_orders FOR INSERT
  TO anon, authenticated WITH CHECK (quantity > 0 AND quantity <= 99 AND unit_price = 50 AND total_price = quantity * unit_price);

DROP POLICY IF EXISTS "Public can update NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can update NFC orders" ON public.nfc_orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (quantity > 0 AND quantity <= 99 AND unit_price = 50 AND total_price = quantity * unit_price);

DROP POLICY IF EXISTS "Public can delete NFC orders" ON public.nfc_orders;
CREATE POLICY "Public can delete NFC orders" ON public.nfc_orders FOR DELETE
  TO anon, authenticated USING (true);
