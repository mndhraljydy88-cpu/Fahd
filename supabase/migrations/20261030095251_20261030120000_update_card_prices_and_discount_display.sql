/*
# Update card prices to 29 SAR and preserve bulk discount orders

1. Modified Tables
- `public.nfc_orders`
- Accepts the new 29 SAR price for the three card products.
- Keeps 69 SAR for the stand.
- Retains 49 SAR as a historical value so existing orders remain valid and unchanged.

2. Data Integrity
- Replaces the previous unit-price check with a constraint that accepts 29, 49, and 69 SAR.
- The 49 SAR value is retained only for historical orders; new storefront card orders use 29 SAR.
- Keeps the total-price check tied to quantity, unit price, and discount.

3. Security
- No tables, columns, RLS settings, policies, or grants are changed.

4. Important Notes
- The storefront applies the 30% bulk discount when the cart contains three or more items.
- Existing historical orders are not rewritten or deleted.
*/

ALTER TABLE public.nfc_orders
  DROP CONSTRAINT IF EXISTS nfc_orders_unit_price_chk;

ALTER TABLE public.nfc_orders
  ADD CONSTRAINT nfc_orders_unit_price_chk
  CHECK (unit_price IN (29, 49, 69));