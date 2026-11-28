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

## Checkout and delivery

Customers choose an open restaurant in their city and pay through Razorpay Test Mode or cash on delivery. Online orders reach the kitchen after capture verification. Staff prepare orders for their restaurant, an online rider in the delivery city receives the handover, and the customer’s delivery code confirms receipt. Order tracking updates from the database.

For Vercel, Render, Neon, test keys, account provisioning and local development, follow the [setup guide](SETUP_GUIDE.md).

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
