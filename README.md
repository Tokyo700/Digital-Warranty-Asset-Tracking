# Digital Warranty & Asset Tracking

Full-stack app for registering products, tracking warranty status, logging maintenance, and managing users. Regular users see a light UI; **admins** get a dark-themed console with broader controls.

## Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, Vite 7, React Router 6, Tailwind CSS, Axios |
| Backend  | Node.js, Express 5, MongoDB (Mongoose), JWT |
| Uploads  | Multer (invoices stored under `backend/uploads/`) |

## Prerequisites

- **Node.js** 18+ (with npm)
- **MongoDB** running locally (default URI targets `127.0.0.1:27017`)

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env   # Windows: copy .env.example .env
npm install
npm run dev
```

API listens on **port 5000** by default. Health check: `GET http://localhost:5000/api/health`

### 2. Frontend

```bash
cd frontend
cp .env.example .env    # Windows: copy .env.example .env
npm install
npm run dev
```

App runs at **http://localhost:5173** (Vite default).

### Environment

**`backend/.env`**

| Variable     | Example |
|--------------|---------|
| `PORT`       | `5000` |
| `MONGO_URI`  | `mongodb://127.0.0.1:27017/digital-warranty` |
| `JWT_SECRET` | Strong random string |
| `CLIENT_URL` | `http://localhost:5173` |

**`frontend/.env`**

| Variable           | Example |
|--------------------|---------|
| `VITE_API_URL`     | `http://localhost:5000/api` |
| `VITE_UPLOADS_URL` | `http://localhost:5000/uploads` |

## Features (high level)

- Register / login with JWT; role **user** or **admin**
- Products: create, list, detail, edit, delete; warranty status (active / expiring / expired)
- **Current requirement** and optional **edited requirement** (shown side by side on the dashboard)
- Maintenance history per product
- **Admin**: dark UI, user/product management, filters, CSV export, stats overview

## API routes (summary)

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/products`, `POST /api/products`, `GET /api/products/:id`, `PATCH /api/products/:id`, `DELETE /api/products/:id`
- `GET /api/products/dashboard/stats`, `POST /api/products/:id/maintenance`
- Admin (JWT + role): `GET/PATCH/DELETE /api/admin/users/:id`, `GET/PATCH/DELETE /api/admin/products/:id`, etc.

## Build for production

```bash
cd frontend && npm run build
```

Serve `frontend/dist` with any static host; point `VITE_API_URL` at your deployed API.

## Repository

**https://github.com/Tokyo700/Digital-Warranty-Asset-Tracking**

## License

Private / all rights reserved unless you add an explicit license file.
