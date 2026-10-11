# 🍔 HungryHub — Online Food Ordering & Delivery Management System

<div align="center">

![HungryHub Banner](https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80)

**An enterprise-grade, full-stack food ordering, kitchen display, delivery routing, and administration management platform.**

[![React](https://img.shields.io/badge/Frontend-React_19_%7C_TypeScript_%7C_Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS_v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Express.js_4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_14+-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Auth](https://img.shields.io/badge/Security-JWT_%7C_bcryptjs-F7DF1E?logo=jsonwebtokens&logoColor=black)](https://jwt.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Architecture](#-system-architecture) •
[Features](#-key-features--role-portals) •
[Database Schema](#-database-schema--design) •
[Demo Credentials](#-demo-accounts--credentials) •
[Quickstart](#-installation--setup-guide) •
[API Reference](#-api-endpoints-reference)

</div>

---

## 📌 Executive Summary

**HungryHub** is a comprehensive, production-ready food delivery and restaurant management system developed for modern culinary ecosystems and database management systems (DBMS) specifications. Built with **React 19**, **TypeScript**, **Express**, and **PostgreSQL**, HungryHub connects customers, restaurant kitchens, delivery personnel, and platform administrators into one unified, real-time ecosystem.

The system adheres strictly to relational database principles, utilizing **disjoint specialization/generalization hierarchies**, **weak entities**, **1:1 mandatory transactions**, and **declarative database triggers** to enforce lifecycle consistency across orders, payments, and dispatch.

---

## 🏛 System Architecture

HungryHub is organized into a clean decoupled client-server architecture:

```mermaid
graph TD
    subgraph Frontend ["Frontend Client (React 19 + TypeScript + Vite)"]
        UI_Cust["🛍️ Customer Portal\n(Browsing, Cart, Checkout, Tracking)"]
        UI_Staff["🍳 Kitchen KDS Portal\n(Live Order Queue, Audio Chime)"]
        UI_Driver["🛵 Driver Portal\n(Status Toggle, Pickup, OTP Delivery)"]
        UI_Admin["👑 Admin Dashboard\n(Recharts Analytics, Catalog, Users)"]
        AuthModal["🔐 Unified Auth & Signup Modal\n(RBAC, Strength Meter, Role Switching)"]
    end

    subgraph API_Gateway ["REST API Server (Express.js - Port 4000)"]
        AuthRoute["/api/auth (Login & Role Registration)"]
        RestRoute["/api/restaurants (Catalog & Menus)"]
        FoodRoute["/api/food-items (Dish Details & Variants)"]
        OrderRoute["/api/orders (Placing, Lifecycle Status)"]
        UserRoute["/api/users (Directory & Driver Status)"]
        MiscRoute["/api/categories, /api/coupons, /api/reviews"]
    end

    subgraph Database ["Relational Database (PostgreSQL - Port 5432)"]
        DB_Users[("app_user\ncustomer | staff | delivery_partner | admin_user")]
        DB_Catalog[("restaurant | menu_item\nfood_variant | food_topping | category")]
        DB_Orders[("orders | order_item\npayment | delivery")]
        DB_Triggers[("⚡ Triggers & Constraints\ntrg_sync_delivery_status")]
    end

    UI_Cust -->|REST / JSON| API_Gateway
    UI_Staff -->|REST / Audio API| API_Gateway
    UI_Driver -->|REST / JSON| API_Gateway
    UI_Admin -->|REST / JSON| API_Gateway
    AuthModal -->|JWT Authentication| API_Gateway

    API_Gateway --> DB_Users
    API_Gateway --> DB_Catalog
    API_Gateway --> DB_Orders
    DB_Orders -.-> DB_Triggers
```

---

## ✨ Key Features & Role Portals

### 1. 🛍️ Customer Experience
- **Live Restaurant & Food Discovery**: Filter by cuisine, dietary preferences (100% Veg / Non-Veg), delivery times, ratings, and price bands.
- **Customizable Menu Items**: Select dish size variants (Regular, Medium, Large) and add-on toppings with dynamic price calculation.
- **Cart & Discount Engine**: Real-time cart drawer with order subtotal, GST calculation, packaging fees, coupon redemption (e.g., `FIRST50`, `TASTY20`), and free delivery threshold progress bar.
- **Multi-Address Checkout**: Manage multiple saved addresses (Home, Work, Other) and select payment methods (UPI, Cards, Wallet, Cash on Delivery).
- **Interactive Visual Order Tracking**: Five-stage live progress bar (`Placed` → `Confirmed` → `Cooking` → `Out for Delivery` → `Delivered`), delivery partner details, direct call links, and 4-digit OTP handoff code.
- **AI Food Concierge**: Floating Gemini AI-powered assistant for personalized dish recommendations and nutritional guidance.

### 2. 🍳 Kitchen Display System (KDS) & Staff Portal
- **Real-Time Order Kanban**: Categorized columns for incoming tickets (`Placed`), in preparation (`Preparing`), cooking (`Cooking`), and packed ready for dispatch (`Packed`).
- **Web Audio Sound Chime Alerts**: Built-in sound notification synthesizing a multi-tone pleasant kitchen chime when new orders arrive.
- **Itemized Kitchen Tickets**: View dish variants, special cooking instructions, allergy notes, and elapsed preparation timers.
- **Menu Availability Management**: Instantly toggle dishes in or out of stock directly from the kitchen terminal.

### 3. 🛵 Delivery Partner Portal
- **Driver Status Toggle**: Switch between **Available** and **Unavailable** states with real-time PostgreSQL synchronization.
- **Active Dispatch View**: Display order details, restaurant address for pickup, customer destination, map directions, and customer contact.
- **Secure OTP Verification**: 4-digit handoff OTP verification before marking an order as successfully delivered.
- **Earnings & Metrics**: Track daily completed trips, payout summaries, and customer ratings.

### 4. 👑 Platform Administration Core
- **Executive KPI Metrics**: Live revenue, total order count, average order value, and active restaurant telemetry.
- **Recharts Analytics**: Graphical revenue trends, peak order hours, and popular cuisine distributions.
- **Menu & Restaurant Catalog Management**: Add, update, or archive restaurants and dish items.
- **Unified Multi-Role User Management**: Centralized user directory displaying **Customers**, **Kitchen Staff**, **Drivers**, and **Administrators** with role badges, associated restaurants/vehicles, and account deletion capability.

### 5. 🔐 Role-Based Access Control & Registration
- **Role-Dedicated Sign Up Across All 4 Portals**:
  - **Customer**: Name, email, phone, password.
  - **Kitchen Staff**: Name, email, phone, role designation, and dynamic restaurant assignment fetched live from PostgreSQL.
  - **Delivery Driver**: Name, email, phone, vehicle type (Bike, Scooter, EV, Cycle), and registration number.
  - **Administrator**: Name, email, phone, and secure **Master Security Key** verification (`MASTER-KEY-882`).
- **Auth Security & UX**:
  - Password visibility toggle (Show/Hide).
  - Visual password strength meter (Weak, Fair, Good, Strong).
  - Terms of Service & Privacy Policy agreement gating.
  - Quick 1-Click Demo Login button on every portal for instant evaluation.

---

## 🗄 Database Schema & Design

The database schema (`backend/database/schema.sql`) models a normalized relational design according to relational calculus and DBMS specifications:

```mermaid
erDiagram
    APP_USER ||--o| CUSTOMER : "specializes as"
    APP_USER ||--o| STAFF : "specializes as"
    APP_USER ||--o| DELIVERY_PARTNER : "specializes as"
    APP_USER ||--o| ADMIN_USER : "specializes as"

    CUSTOMER ||--o{ CUSTOMER_ADDRESS : "saves"
    CUSTOMER ||--o{ ORDERS : "places"
    CUSTOMER ||--o| CART : "owns"

    RESTAURANT ||--o{ STAFF : "employs"
    RESTAURANT ||--o{ MENU_ITEM : "serves"
    RESTAURANT ||--o{ ORDERS : "fulfills"
    RESTAURANT ||--o{ REVIEW : "receives"

    MENU_ITEM ||--o{ FOOD_VARIANT : "has"
    MENU_ITEM ||--o{ FOOD_TOPPING : "has"
    MENU_ITEM ||--o{ ORDER_ITEM : "included in"
    CATEGORY ||--o{ MENU_ITEM : "classifies"

    ORDERS ||--|{ ORDER_ITEM : "contains"
    ORDERS ||--|| PAYMENT : "settled via (1:1)"
    ORDERS ||--|| DELIVERY : "fulfilled via (1:1)"
    DELIVERY_PARTNER ||--o{ DELIVERY : "assigned to"
```

### Relational Entity Highlights

| Entity / Table | Type | Purpose & DBMS Rules |
| :--- | :--- | :--- |
| `app_user` | Supertype Entity | Base entity holding core credentials (`user_id`, `name`, `email`, `phone`, `password_hash`, `role`). Uses `CHECK (role IN ('Customer','Staff','DeliveryPartner','Admin'))`. |
| `customer` | Disjoint Subtype | Inherits from `app_user` via `user_id REFERENCES app_user(user_id) ON DELETE CASCADE`. Tracks `wallet_balance`. |
| `customer_address` | 1:N Entity | Stores multiple tagged addresses (`Home`, `Work`) per customer with default address flags. |
| `staff` | Disjoint Subtype | References `app_user` and `restaurant(restaurant_id)`. Tracks staff designation (Head Chef, Manager). |
| `delivery_partner` | Disjoint Subtype | References `app_user`. Tracks `vehicle_type`, `vehicle_number`, and `availability_status` (`Available`, `Unavailable`, `OnDelivery`). |
| `admin_user` | Disjoint Subtype | References `app_user`. Holds platform permissions and `access_level`. |
| `restaurant` | Strong Entity | Stores venue info, cuisine tags, ratings, delivery estimates, coordinates, and operating status. |
| `menu_item` | Weak Entity | Owned by `restaurant`. Holds dish pricing, nutritional info, dietary flags (`is_veg`), and prep times. |
| `food_variant` / `food_topping` | Dependent Entities | Configurable options and price adjustments per dish. |
| `orders` | Master Entity | Connects customer, restaurant, delivery address snapshot, financial totals, order status, and handoff OTP. |
| `order_item` | Weak Entity | Owned by `orders`. Snapshots item quantities, calculated unit prices, chosen variant, and selected toppings. |
| `payment` | 1:1 Mandatory Entity | Strictly 1:1 with `orders`. Tracks transaction date, payment method (`UPI`, `Card`, `Wallet`, `COD`), and status. |
| `delivery` | 1:1 Mandatory Entity | Strictly 1:1 with `orders`. References assigned `delivery_partner`, pickup timestamp, and delivery timestamp. |
| `coupon` / `review` | Lookup & Feedback | Manages discount promotions, minimum orders, ratings, and customer comments. |

### ⚡ Automated Database Trigger

```sql
CREATE OR REPLACE FUNCTION sync_delivery_status() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_status = 'Out for Delivery' THEN
    UPDATE delivery
       SET delivery_status = 'Out for Delivery',
           pickup_time = COALESCE(pickup_time, now())
     WHERE order_id = NEW.order_id;
  ELSIF NEW.order_status = 'Delivered' THEN
    UPDATE delivery
       SET delivery_status = 'Delivered',
           delivered_time = now()
     WHERE order_id = NEW.order_id;
    UPDATE payment
       SET payment_status = 'Paid'
     WHERE order_id = NEW.order_id AND payment_status = 'Pending';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_delivery_status
AFTER UPDATE OF order_status ON orders
FOR EACH ROW
WHEN (OLD.order_status IS DISTINCT FROM NEW.order_status)
EXECUTE FUNCTION sync_delivery_status();
```

---

## 🔑 Demo Accounts & Credentials

For viva demonstrations, testing, or quick evaluation, use the pre-seeded accounts below (all passwords are set to `demo1234`):

| Role | Name | Email Address | Password | Details / Assigned Entity |
| :--- | :--- | :--- | :--- | :--- |
| **🛍️ Customer** | Bondada Manoj Kumar | `customer@hungryhub.in` | `demo1234` | ₹500 Wallet balance, 2 saved addresses |
| **🍳 Kitchen Staff** | Chef Mario | `staff@pizzeria.in` | `demo1234` | Head Chef @ *Luigi's Italian Trattoria* |
| **🛵 Delivery Partner** | Alex Rivera | `driver@hungryhub.in` | `demo1234` | EV Bike (DL-01-AB-1234), Rating: 4.9★ |
| **👑 Administrator** | Root Admin | `admin@hungryhub.in` | `demo1234` | Full privileges (Master Key: `MASTER-KEY-882`) |

> 💡 **Tip**: Each login modal tab includes an **"Instant 1-Click Demo Login"** button that automatically fills and authenticates using these accounts.

---

## 💻 Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Motion](https://motion.dev/) & [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Charts**: [Recharts](https://recharts.org/)
- **AI Integration**: [@google/genai](https://www.npmjs.com/package/@google/genai)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules)
- **Framework**: [Express.js 4](https://expressjs.com/)
- **Database Driver**: [pg (node-postgres)](https://node-postgres.com/)
- **Security**: [bcryptjs](https://www.npmjs.com/package/bcryptjs) & [jsonwebtoken (JWT)](https://jwt.io/)
- **Environment**: [dotenv](https://www.npmjs.com/package/dotenv) & [cors](https://www.npmjs.com/package/cors)

---

## 🚀 Installation & Setup Guide

### Prerequisites
1. **Node.js** (v18.x or later installed)
2. **PostgreSQL** (v14.x or later installed and running locally)
   - Windows: [Download Installer](https://www.postgresql.org/download/windows/)
   - macOS: `brew install postgresql@16 && brew services start postgresql@16`
   - Linux: `sudo apt install postgresql postgresql-contrib && sudo systemctl start postgresql`

---

### Step 1: Database Setup

1. Open your terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to match your local PostgreSQL server credentials:
   ```env
   PORT=4000
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=hungryhub
   PGUSER=postgres
   PGPASSWORD=your_postgres_password_here
   JWT_SECRET=hungryhub_super_secret_jwt_key_2025
   FRONTEND_ORIGIN=http://localhost:3000
   ```

3. Initialize & Seed the Database:
   Run the automated database setup script. This script automatically connects to PostgreSQL, creates the `hungryhub` database, executes `schema.sql`, and populates sample data from `seed.sql`:
   ```bash
   npm run db:setup
   ```

4. Start the Backend API Server:
   ```bash
   npm run dev
   ```
   You will see:
   ```
   HungryHub API listening on http://localhost:4000
   ```
   Verify by opening `http://localhost:4000/api/health` in your browser (should return `{"status":"ok"}`).

---

### Step 2: Frontend Setup

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd HungryHub-Online-Food-Ordering-System--main
   npm install
   ```

2. Optional: Configure Frontend Environment
   If running on defaults, the frontend connects directly to `http://localhost:4000/api`. If needed, create `.env.local`:
   ```env
   VITE_API_URL=http://localhost:4000/api
   GEMINI_API_KEY=your_optional_gemini_api_key
   ```

3. Launch the Development Server:
   ```bash
   npm run dev
   ```
   The client will start at:
   ```
   http://localhost:3000
   ```

---

## 📡 API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user (`Customer`, `Staff`, `DeliveryPartner`, `Admin`) |
| `POST` | `/api/auth/login` | Authenticate user credentials & receive JWT token |

### Restaurants (`/api/restaurants`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/restaurants` | List all restaurants with search & cuisine filtering |
| `GET` | `/api/restaurants/:id` | Get specific restaurant details & metadata |
| `GET` | `/api/restaurants/:id/menu`| Get all menu items belonging to a restaurant |
| `POST` | `/api/restaurants` | Create a new restaurant record (Admin) |
| `PUT` | `/api/restaurants/:id` | Update restaurant details (Admin) |
| `DELETE` | `/api/restaurants/:id` | Remove restaurant (Admin) |

### Food Items (`/api/food-items`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/food-items` | Get menu items with category, veg, & popular filters |
| `GET` | `/api/food-items/:id` | Get dish details including size variants & toppings |
| `POST` | `/api/food-items` | Add a new menu item |
| `PUT` | `/api/food-items/:id` | Update dish details & availability |
| `DELETE` | `/api/food-items/:id` | Delete a dish from the menu |

### Orders & Checkout (`/api/orders`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/orders` | Fetch orders (filtered by customer, restaurant, or role) |
| `GET` | `/api/orders/:id` | Get complete order details with item breakdown & payment |
| `POST` | `/api/orders` | Place a new order with items, address snapshot & payment |
| `PATCH` | `/api/orders/:id/status`| Update status (`Placed` → `Cooking` → `Out for Delivery` → `Delivered`) |

### Users & Drivers (`/api/users`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users` | List all system users with role specifics (Admin Directory) |
| `DELETE` | `/api/users/:id` | Delete user account & cascade records |
| `PATCH` | `/api/users/drivers/:id/status` | Update driver availability (`Available`/`Unavailable`) |
| `GET` | `/api/users/me` | Fetch authenticated profile details |

### Miscellaneous (`/api`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/categories` | List cuisine and food category tags |
| `GET` | `/api/coupons` | List valid promotional coupon codes |
| `GET` | `/api/reviews` | List customer reviews for restaurants & dishes |
| `POST` | `/api/reviews` | Post a new customer review & rating |

---

## 📂 Project Directory Structure

```
DBMS/
├── backend/
│   ├── database/
│   │   ├── schema.sql            # Full PostgreSQL DDL (tables, triggers, indexes)
│   │   └── seed.sql              # Pre-populated restaurants, dishes, demo accounts
│   ├── src/
│   │   ├── db.js                 # PostgreSQL connection pooling via pg
│   │   ├── server.js             # Express app & route registry
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT verification & user context
│   │   ├── routes/
│   │   │   ├── auth.routes.js    # Register & Login controllers
│   │   │   ├── restaurants.routes.js
│   │   │   ├── foodItems.routes.js
│   │   │   ├── orders.routes.js
│   │   │   ├── users.routes.js   # User directory & driver status
│   │   │   └── misc.routes.js    # Categories, coupons, reviews
│   │   ├── scripts/
│   │   │   └── setupDb.js        # Automated DB setup & seeding runner
│   │   └── utils/
│   │       └── mappers.js        # SQL snake_case to frontend camelCase mappers
│   ├── .env.example
│   └── package.json
│
├── HungryHub-Online-Food-Ordering-System--main/
│   ├── public/                   # Static assets & icons
│   ├── src/
│   │   ├── api.ts                # Typed fetch API client
│   │   ├── App.tsx               # Root component & role routing
│   │   ├── types.ts              # TypeScript interfaces
│   │   ├── components/
│   │   │   ├── Navbar.tsx        # Top navigation with role switcher & cart badge
│   │   │   ├── Footer.tsx
│   │   │   ├── RoleSwitcher.tsx
│   │   │   ├── common/
│   │   │   │   ├── AuthModal.tsx # Multi-role Sign Up & Login modal
│   │   │   │   ├── ChatModal.tsx # AI concierge support modal
│   │   │   │   └── Toast.tsx     # Animated notifications
│   │   │   ├── customer/         # Customer ordering & checkout views
│   │   │   │   ├── CartDrawer.tsx
│   │   │   │   ├── CheckoutModal.tsx
│   │   │   │   ├── FoodCard.tsx
│   │   │   │   ├── FoodDetailsModal.tsx
│   │   │   │   ├── OrderTrackingModal.tsx
│   │   │   │   ├── OrdersView.tsx
│   │   │   │   ├── RestaurantDetailView.tsx
│   │   │   │   ├── RestaurantsView.tsx
│   │   │   │   └── UserProfileView.tsx
│   │   │   ├── staff/
│   │   │   │   └── StaffDashboard.tsx  # Kitchen Display System (KDS) + Audio chime
│   │   │   ├── driver/
│   │   │   │   └── DriverDashboard.tsx # Driver dispatch & availability toggle
│   │   │   └── admin/
│   │   │       └── AdminDashboard.tsx  # KPI metrics, charts, users directory
│   ├── package.json
│   ├── vite.config.ts
│   └── README.md
│
└── README.md                     # Root comprehensive project README
```

---

## 🧪 Verification & Testing

To verify the installation and integrity of the code:

1. **Frontend Type Checking & Build**:
   ```bash
   cd HungryHub-Online-Food-Ordering-System--main
   npm run lint     # tsc --noEmit (0 TypeScript errors)
   npm run build    # Vite production bundle verification
   ```

2. **Backend Route Verification**:
   ```bash
   cd backend
   node --check src/server.js
   node --check src/routes/auth.routes.js
   node --check src/routes/users.routes.js
   ```

3. **Database Health Verification**:
   ```bash
   curl http://localhost:4000/api/health
   curl http://localhost:4000/api/restaurants
   curl http://localhost:4000/api/food-items
   ```

---

## 👥 Contributors & Academic Context

- **Course**: 23CSE202 — Database Management Systems (DBMS)
- **Project**: HungryHub — Online Food Ordering & Delivery Management System
- **Focus**: Relational database modeling, normalization, trigger-based transactional consistency, role-based access control, and responsive modern web architecture.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
