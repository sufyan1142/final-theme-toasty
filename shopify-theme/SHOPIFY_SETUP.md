# Toasty Keeps — Shopify Online Store 2.0 Theme Setup

This folder contains a complete, upload-ready Shopify Online Store 2.0 theme matching your Toasty Keeps storefront design, typography (`Newsreader`, `Plus Jakarta Sans`, `Caveat`), warm cotton-paper palette, brand logos, optional basket selector, handwritten card preview, and 4-step Custom Basket Builder.

## 1. Upload the Theme ZIP
1. Open your **Shopify Admin → Online Store → Themes**.
2. Click **Add theme → Upload zip file**.
3. Upload `toasty-keeps-shopify-theme.zip`.
4. Click **Customize** to preview and configure your collections and photos, then **Publish** when ready.

## 2. Create the 4 Custom Pages
In **Shopify Admin → Online Store → Pages**, create these pages and assign the matching **Theme template** on the right-hand sidebar:
- **Build a Basket** (handle: `build-a-basket`) → Template: `page.build-a-basket`
- **About** (handle: `about`) → Template: `page.about`
- **Journal** (handle: `journal`) → Template: `page.journal`
- **Where’s my parcel?** (handle: `track-order`) → Template: `page.track-order`

## 3. Connect Your Collections & Builder Items
1. Open **Online Store → Themes → Customize**.
2. On the **Home page**, select your collections for **Fresh Pages** and **Ready-made sets**, and upload your hero and wrapping-table photos.
3. Navigate to **Build a Basket** in the top page selector:
   - Assign your **Individual items collection** (chocolates, mugs, stationery, teas, etc.) so customers can mix and match real Shopify products.
   - Optionally link each **Basket or box option** block to a real Shopify product (e.g., *Woven Rattan Basket* at PKR 750) so it is added automatically to the cart alongside the chosen items.

## 4. Update Contact & Shop Details
In **Theme Settings → Contact & Shop Details**, replace the placeholder WhatsApp number, email, Instagram handle, and reply hours with your real store details.

## 5. Optional Product Metafields
If you want per-product warm opening lines and accordion details on product pages, add these Product Metafields in **Settings → Custom data → Products**:
- `custom.tagline` (Single line text)
- `custom.opening_line` (Multi-line text)
- `custom.inside` (Rich text)
- `custom.wrapping` (Multi-line text)
- `custom.delivery` (Multi-line text)
