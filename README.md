# Mini Inventory System

A full-stack inventory management system supporting multiple warehouses and atomic stock operations.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Node.js, TypeScript, Express        |
| ORM      | Prisma                              |
| Database | PostgreSQL                          |
| Frontend | React, TypeScript, Vite             |

## Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [Docker](https://www.docker.com/) (for PostgreSQL)

---

## Setup & Run

### 1. Start the database

```bash
docker compose up -d
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate   # runs Prisma migrations and generates the client
npm run dev          # starts the API on http://localhost:3000
```

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev          # starts Vite on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## API Reference

### Products

| Method | Endpoint        | Description              |
|--------|-----------------|--------------------------|
| GET    | /api/products   | List all products (with inventory per warehouse) |
| POST   | /api/products   | Create a product `{ name, sku }` |

### Warehouses

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | /api/warehouses   | List all warehouses      |
| POST   | /api/warehouses   | Create a warehouse `{ name, location? }` |

### Stock Operations

All stock operations use database transactions.

| Method | Endpoint              | Body                                                        |
|--------|-----------------------|-------------------------------------------------------------|
| POST   | /api/inventory/add    | `{ productId, warehouseId, quantity }`                      |
| POST   | /api/inventory/remove | `{ productId, warehouseId, quantity }`                      |
| POST   | /api/inventory/transfer | `{ productId, fromWarehouseId, toWarehouseId, quantity }` |

### Logs (Bonus)

| Method | Endpoint    | Description                     |
|--------|-------------|---------------------------------|
| GET    | /api/logs   | Last 100 stock change events    |

---

## Database Schema

```
Product        — id, name, sku (unique), createdAt
Warehouse      — id, name, location?, createdAt
Inventory      — id, productId, warehouseId, quantity  [unique: productId+warehouseId]
StockLog       — id, inventoryId, operation, quantity, note?, createdAt
```

Migrations are managed by Prisma and live in `backend/prisma/migrations/`.

---

## Design Decisions

- **Upsert on add/transfer-in**: `Inventory` rows are created on first stock addition; there is no need to pre-create them.
- **Atomic transfers**: Both the decrement and increment happen inside a single `prisma.$transaction` call. If either step fails, the whole transaction is rolled back.
- **Insufficient stock**: The backend checks available quantity inside the transaction before decrementing, returning a descriptive 400 error on failure.
- **Logging**: Every stock operation writes a `StockLog` entry within the same transaction, ensuring logs are always consistent with actual stock levels.
- **Vite proxy**: The frontend dev server proxies `/api` requests to `localhost:3000`, so no CORS configuration is needed during development.

---

## Bonus Features Implemented

- **Stock change logging** — every add, remove, transfer_out, and transfer_in is recorded in `StockLog` and displayed in the UI's "Recent Activity" panel.
