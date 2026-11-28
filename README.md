# HungryHub

A food-ordering system built for a Database Management Systems course. Customers choose dishes, restaurant staff process orders, delivery partners fulfil them, and administrators oversee the service. The React client calls an Express API backed by PostgreSQL.

![Order architecture showing the React client, Express API, database and fulfilment views](docs/images/guide.png)

[Open HungryHub](https://hungry-hub-online-food-ordering-sys.vercel.app/) · [Backend health endpoint](https://hungryhub-online-food-ordering-system.onrender.com/api/health)

## Run a local demo

Use Node.js with npm and a local PostgreSQL instance. Choose a **disposable development database**. The setup script rebuilds the target database’s `public` schema and loads the seed dataset.

**1. Start the API** from the repository root:

```sh
cd backend
npm ci
cp .env.example .env
```

Set the local `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` and `PGDATABASE` in that file. Then run:

```sh
npm run db:setup
npm run dev
```

Check `http://localhost:4000/api/health`. A successful response contains `"status": "ok"`.

**2. Start the web app** in a second terminal from the repository root:

```sh
cd HungryHub-Online-Food-Ordering-System--main
npm ci
npm run dev
```

Open `http://localhost:3000`. The Vite client defaults to `http://localhost:4000/api`. For another backend, set `VITE_API_URL` to its base URL including `/api`. Use the seeded demo roles to follow an order from customer checkout through fulfilment.

## Follow the data

| Layer | Source | What to look for |
| --- | --- | --- |
| Web app | [Runnable Vite project](HungryHub-Online-Food-Ordering-System--main/) | Customer, staff, driver and admin views |
| API | [Express routes](backend/src/routes/) | Login, restaurants, food items and order operations |
| Storage | [SQL schema](backend/database/schema.sql) | Keys, relationships, checks and order status logic |
| Demo records | [Seed SQL](backend/database/seed.sql) | Sample users, restaurants, menu items and orders |

One restaurant has many menu items. Each order contains line items that preserve the purchase-time price. Payments and deliveries are related to orders. The cart stays in the frontend until checkout. In the hosted arrangement, Vercel serves the UI, Render serves the API and Neon hosts PostgreSQL.

[Course design document](HungryHub-Online-Food-Ordering-System--main/src/UI_Design_Document.cc.pdf) · [Database setup notes](SETUP_GUIDE.md)
