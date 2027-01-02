# Fashion House / Eye On Bags women store

Next.js + Tailwind + react-icons. 168 products (65 original + 103 Facebook, deduped). International City, Dubai, UAE. Phones +971 56 267 1799 / +971 52 137 4434. Delivery UAE seven emirates only, COD + advance, free next-day delivery. Online payment disabled until API keys; never collect card numbers in this site.

## Orders (MongoDB)

Copy `.env.example` to `.env.local`, replace `<db_username>` and `<db_password>` in `MONGODB_URI`, and set `ADMIN_PASSWORD`. The database is `handbags-and-shoes`; MongoDB automatically creates it and the `orders` collection when the first order is placed, so do not create a collection manually. Stripe keys in `.env.example` are placeholders for later. On Vercel, add the same variables in Project Settings > Environment Variables.

- Checkout saves orders via `POST /api/orders` (server-priced, status `pending`) and shows the customer an order number.
- Customers track at `/track?order=FH-...`.
- Admin logs in at `/admin` with `ADMIN_PASSWORD` (server-side check, httpOnly cookie), sees paginated orders (20/page, search + status filter), and updates status: pending / confirmed / shipped / delivered / cancelled.
- If `MONGODB_URI` is missing, checkout/admin show a clear configuration error instead of fake success.
