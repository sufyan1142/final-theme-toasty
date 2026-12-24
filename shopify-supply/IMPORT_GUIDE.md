# Toasty Keeps — Shopify Assets & Products Supply Guide

Everything you need to populate your Shopify store with the exact Toasty Keeps catalog, brand marks, and photography is included in this folder.

## What’s inside
- **`products/shopify-products-all.csv`** — Complete 55-product catalog (all 16 storefront sets/stationery/add-ons + 35 individual Custom Basket Builder items + 4 optional baskets/boxes) formatted for Shopify’s official importer, including paper-style variants, occasion tags, SKUs, and product metafields.
- **`products/shopify-products-main.csv`** — Just the 16 main storefront products (10 ready-made sets, 3 stationery pieces, 3 add-ons) if you prefer to import them separately.
- **`products/shopify-products-builder-and-baskets.csv`** — Just the 35 Custom Basket Builder items + 4 optional basket/box vessels.
- **`products/image-mapping.csv`** — Reference sheet showing which photo file goes with each product handle.
- **`assets/brand/`** — Your crisp Toasty Keeps mascot mark (`toasty-keeps-mark.png`) and horizontal footer lockup (`toasty-keeps-lockup.png`).
- **`assets/products/`** — All 12 cleanly named product & wrapping-table photos ready to upload to Shopify.
- **`collections-guide.json`** — Exact automated collection rules and theme section photo placements.

## Quick Import Steps (5 Minutes)

### 1. Import Your Products
1. In **Shopify Admin**, make sure your store currency is set to **PKR** (*Settings → Store details*).
2. Go to **Products → Import**.
3. Upload **`products/shopify-products-all.csv`** (or import `shopify-products-main.csv` first, then `shopify-products-builder-and-baskets.csv`).
4. Review the preview and click **Import products**.

### 2. Attach Product Photos & Editorial Images
1. Upload the images from **`assets/products/`** directly onto each matching product in **Products** (see `products/image-mapping.csv` for exact matches).
2. In **Online Store → Themes → Customize**, add the editorial photos:
   - **Home Hero** left card: `wedding-keepsake-box.jpg` · right card: `woven-willow-basket.jpg`
   - **Home → How it works** wrapping photo: `wrapping-table-atelier.jpg`
   - **About page** story photo: `wrapping-table-atelier.jpg`
   - **Journal page** feature photo: `slow-morning-basket.jpg` · wrapping photo: `wrapping-table-atelier.jpg`

### 3. Create 6 Automated Collections
In **Products → Collections → Create collection**, choose **Automated** with these rules:
- **Ready-made sets** → Product tag is equal to `Ready-made sets`
- **Fresh Pages** → Product tag is equal to `Fresh Pages`
- **Stationery** → Product tag is equal to `Stationery`
- **Add-ons** → Product tag is equal to `Add-ons`
- **Builder items** → Product tag is equal to `builder-item`
- **Baskets & boxes** → Product tag is equal to `basket-option`

### 4. Link Collections in Theme Editor
1. Open **Online Store → Themes → Customize**.
2. On the **Home page**, assign **Fresh Pages** to the seasonal section and **Ready-made sets** to the sets grid.
3. Switch to **Pages → build-a-basket**:
   - Set **Individual items collection** to **Builder items**.
   - Link each optional basket block to its matching product (*Cream Linen Keepsake Box*, *Slatted Pine Wood Crate*, *Woven Willow Basket*, *Kraft Folding Gift Box*).
