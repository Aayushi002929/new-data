# StockWise — RetailEdge Intelligence

StockWise is a beginner-friendly retail analytics dashboard built to help managers spot inventory risk, compare product and store performance, and plan replenishment. It is a decision-support portfolio project; it does not create purchase orders.

## Business problem

RetailEdge operates 10 stores and sells 100 products supplied by 15 suppliers. Managers need one view of sales, inventory exposure, supplier lead times, slow-moving lines, and practical reorder suggestions.

## Features

- Executive overview with revenue, profit, units, inventory value, stock risk, and data-derived business insights.
- Sales analytics with category, store, product and period filters, product profit estimates, and CSV export.
- Inventory health by store-product line with search, filters, sortable columns, and status definitions.
- Reorder calculations with priority, supplier lead time, suggested quantities, review flags, and CSV export.
- Product detail view with sales, profit, inventory, supplier and recommendation context.
- Store and supplier comparisons.
- Data Management with demo worksheet exports, row counts, source status and setup instructions.
- Responsive layout and deterministic sample data that runs without credentials.

## Technology

Next.js App Router, JavaScript, Tailwind CSS, Recharts, Lucide React, and Google Sheets API. Google API credentials are read only in server routes.

## Dataset

The demo source contains 100 products, 10 stores, 15 suppliers, 10,000 logically related sales rows and 1,000 product-store inventory rows. Product demand tiers, seasonal multipliers, store effects, supplier lead times, margins and stock anomalies shape the sample. IDs link the five datasets.

The generated demo history is anchored to 14 December 2026 to keep period filters repeatable. Replace that anchor with a real current-date window for a live operational deployment.

## Business rules and assumptions

- Revenue is taken from the Sales `revenue` field, which represents net revenue after any discount.
- Gross profit is estimated as net revenue minus units sold multiplied by the product's current cost price. Historical cost changes are not present.
- Inventory value = available stock × current cost price.
- Average daily demand = product-store units in the loaded history ÷ 365. For live data, provide a full year or adapt the period to your sheet's coverage.
- Reorder point = average daily demand × supplier lead time + five days of safety stock.
- Target stock = average daily demand × (supplier lead time + 14 review days) + five days of safety stock, rounded up, with a minimum of four units above the reorder point for active products.
- Priority is Critical when stock is zero or below the reorder point. High, Medium and Low divide the remaining buffer into thirds, starting closest to the reorder point.
- Suggested quantity = max(0, target stock − available stock). The calculation never places an order.
- Store turnover is shown as a proxy: selected-period COGS ÷ current stock value. Average inventory history is not available, so this is not a true accounting turnover metric.
- Out of stock is zero units; Critical is below calculated reorder point; Low Stock is below the sheet's reorder level; Slow Moving is near-zero daily demand with stock; Excess Stock is over 90 demand-days. Other lines are Healthy.
- The dataset has no stock history, actual stockout events, delivery performance, or lost sales. The app does not infer these.

## Local setup

1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env.local` (optional for demo mode).
3. Run `npm install`.
4. Run `npm run dev` and open http://localhost:3000.
5. Run `npm run build` to create the production build.

## Google Sheets connection

1. Create a Google Cloud project and enable Google Sheets API.
2. Create a service account and generate a JSON key.
3. Share the spreadsheet with the service account email as Viewer.
4. Create these five tabs with the exact first-row headers below:
   - Products: `product_id, product_name, category, cost_price, selling_price, supplier_id`
   - Sales: `order_id, order_date, product_id, store_id, quantity_sold, revenue, discount`
   - Inventory: `product_id, store_id, available_stock, reorder_level, last_updated`
   - Stores: `store_id, store_name, city, region`
   - Suppliers: `supplier_id, supplier_name, lead_time_days, supplier_location`
5. Add `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and `GOOGLE_PRIVATE_KEY` to the deployment environment. Store the private key with newlines or escaped `\n` sequences.
6. Set `DATA_SOURCE=live`. The key is used in the server-only `/api/data` route and is never sent to the browser. The connection is read-only.

If live credentials are absent or the API request fails, `/api/data` returns demo data and a fallback message.

## Vercel deployment

1. Push this project to a GitHub repository.
2. In Vercel, import that repository and keep the detected Next.js defaults.
3. Set the Google Sheets environment variables only when enabling live mode; otherwise the app starts in demo mode.
4. Deploy. Vercel redeploys on subsequent pushes to the connected branch.

## Screenshots

Add dashboard screenshots here after deployment.

## Limitations

Demo records are synthetic and should not be used for purchasing decisions. Period filtering uses the anchored demo window. Current product cost is used to estimate historical profit. Reorder suggestions use a transparent fixed five-day safety stock plus a 14-day review buffer. The sample's generated seed is deterministic but its activity pattern is illustrative.
