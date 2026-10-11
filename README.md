# 🍔 HungryHub — Online Food Ordering System

HungryHub is a full-stack food ordering application built as a Database Management Systems (DBMS) project. It connects customers, restaurants, restaurant staff, delivery partners, and administrators.

## 🚀 Live Deployment

- **Frontend (Vercel):** https://hungry-hub-online-food-ordering-sys.vercel.app/
- **Backend API (Render):** https://hungryhub-online-food-ordering-system.onrender.com
- **Backend health check:** https://hungryhub-online-food-ordering-system.onrender.com/api/health
- **Database (Neon):** Hosted PostgreSQL database used by the backend.

## 🏗️ Architecture

```mermaid
flowchart TD
    A[User's Browser] --> B[React + TypeScript Frontend\nHosted on Vercel]
    B -->|HTTP API requests / JSON| C[Node.js + Express Backend\nHosted on Render]
    C -->|SQL over PostgreSQL connection| D[(PostgreSQL Database\nHosted on Neon)]
    D --> C
    C --> B
    B --> A
```

### How the services work together

1. The **frontend** displays the website and sends API requests to the backend.
2. The **backend** validates requests, applies application logic, and runs SQL queries using the PostgreSQL `pg` driver.
3. **Neon PostgreSQL** stores persistent application data in the cloud.
4. The backend returns the results to the frontend, which updates the interface.

The browser does **not** connect directly to the database. The database connection string and other secrets belong in the Render environment variables, not in frontend code or GitHub. The frontend uses `VITE_API_URL` to identify the backend API.

## 🗄️ DBMS Design

HungryHub uses **PostgreSQL**, a relational database management system (RDBMS). Data is organised into related tables instead of one large table.

Core database concepts used in the design:

- **Primary keys (PK):** Uniquely identify records, such as a user, restaurant, menu item, or order.
- **Foreign keys (FK):** Connect related records and help maintain referential integrity.
- **Constraints:** Rules such as `NOT NULL`, `UNIQUE`, and `CHECK` help prevent invalid data.
- **Normalization:** Separating users, restaurants, menu items, orders, payments, and deliveries reduces repeated data and update anomalies.
- **ER modelling and cardinality:** Describe entities and relationships before translating them into relational tables.

Typical relationships include:

- One restaurant can have many menu items.
- One customer can place many orders.
- One order can contain multiple order items.
- Order items reference menu items and preserve the unit price recorded at purchase time.
- Orders are associated with payment and delivery information.
- A delivery partner can be assigned multiple deliveries over time.

> The exact table names, constraints, and relationships enforced in the deployed database are determined by the SQL schema used to initialise it. Consult the project's database schema and DBMS design document for the complete ER diagram and relational schema.

## 🧰 Technology Stack

| Layer | Technology | Hosting |
|---|---|---|
| Frontend | React, TypeScript, Vite | Vercel |
| Backend | Node.js, Express | Render |
| Database | PostgreSQL | Neon |
| Database driver | `pg` (node-postgres) | Backend service |

## 💻 Local Development

### 1. Backend

```bash
cd backend
npm install
```

Create a local `backend/.env` file using the variable names required by the backend's `.env.example`. For a local database, configure the PostgreSQL connection settings. For the hosted database, configure `DATABASE_URL` securely. Never commit `.env` files or database credentials.

Start the backend using the script defined in `backend/package.json`, commonly:

```bash
npm start
```

Check the local health endpoint at `http://localhost:4000/api/health` if the backend is configured to use port `4000`.

### 2. Frontend

Open a second terminal and navigate to the frontend directory that contains its `package.json` and Vite configuration. Install dependencies:

```bash
npm install
```

Create the appropriate local Vite environment file and set the backend URL, for example:

```env
VITE_API_URL=http://localhost:4000/api
```

Then run:

```bash
npm run dev
```

Use the local URL printed by Vite in the terminal. For the deployed frontend, `VITE_API_URL` should point to the Render API URL ending in `/api`.

### 3. Database

Use the SQL schema and seed files provided in the backend repository, if present, to create the required tables and development data. Run setup scripts only after checking their instructions and target database. Do not run destructive schema or seed operations against the production Neon database unless intended.

## 🔎 Health Check

Open the following endpoint to confirm that the Render API process responds:

https://hungryhub-online-food-ordering-system.onrender.com/api/health

A successful response is expected to look like:

```json
{"status":"ok"}
```

This endpoint confirms API health; it does not by itself verify every database table or application feature.

## 🔐 Security Notes

- Keep `DATABASE_URL`, JWT secrets, and other private credentials in server-side environment variables.
- Do not put database credentials or private API keys in variables exposed to frontend JavaScript.
- Keep `.env` files out of version control.
- Use test accounts and test orders when demonstrating the live application.

## 🎓 Project Focus

**Course:** Database Management Systems (DBMS)  
**Project:** HungryHub — Online Food Ordering System  
**Focus areas:** Relational modelling, ER diagrams, primary and foreign keys, cardinality, integrity constraints, normalization, SQL queries, and application-to-database connectivity.
