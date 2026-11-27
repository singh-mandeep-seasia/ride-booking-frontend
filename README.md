# Rydr — Ride Booking Platform Frontend

A modern, responsive React + TypeScript ride-booking frontend inspired by Uber, built with **Vite**, **Tailwind CSS v4**, **React Leaflet**, **Axios**, and **Zustand**.

Supports three distinct role-based portals in a single application:
- **Customer / Passenger** — Ride booking, live map & route estimation, driver tracking, payments, saved addresses, and support.
- **Rider / Driver** — Mobile-first partner cockpit with online/offline toggle, incoming ride requests, active trip controls, earnings, vehicles, and KYC documents.
- **Manager / Admin** — Desktop-first operations console with Recharts analytics, customer/driver management, KYC approvals, bookings, vehicles, payments & refunds, coupons, reviews, support, and platform settings.

---

## Tech Stack

| Category | Technology |
|---|---|
| **Framework** | React 19, TypeScript, Vite |
| **Styling & UI** | Tailwind CSS v4, Radix UI / shadcn-style primitives, Lucide React |
| **Routing** | React Router DOM v7 (`ProtectedRoute`, `PublicRoute`, `RoleBasedRoute`) |
| **API & State** | Axios (interceptors + single-flight refresh), Native React Hooks, Zustand |
| **Forms & Validation** | React Hook Form, Zod |
| **Maps** | React Leaflet, OpenStreetMap & CartoDB Positron tiles |
| **Charts & Monitoring** | Recharts, Sentry (`@sentry/react`) |

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_SENTRY_DSN=
```

### 3. Run Development Server

```bash
npm run dev
```

---

## Demo Mode (Login Without Backend)

If your backend is not running yet, you can still test every portal, map, booking flow, and analytics chart:

1. Open `/customer/login`, `/rider/login`, or `/manager/login`.
2. Click **"Continue as Demo Passenger"**, **"Continue as Demo Driver"**, or **"Continue as Demo Manager"**.
3. The built-in demo adapter ([src/utils/demoAdapter.ts](src/utils/demoAdapter.ts)) intercepts demo sessions (`demo-access-*` tokens) with realistic interactive data, while real backend logins bypass it automatically.

---

## Project Structure

```text
ride-booking-frontend/
├── public/
│   └── _redirects               # SPA fallback for Cloudflare Pages / Netlify
├── src/
│   ├── assets/images/           # Generated visual & vehicle assets
│   ├── components/
│   │   ├── common/              # ErrorBoundary, EmptyState, ErrorState, Toast, Pagination
│   │   ├── forms/               # LocationAutocompleteInput
│   │   ├── maps/                # RideMap (Carto/OSM tiles, custom pins, route & controls)
│   │   ├── tables/              # Reusable DataTable
│   │   └── ui/                  # Button, Input, Card, Dialog, Switch, Badge, Avatar
│   ├── constants/               # API endpoints & status labels
│   ├── hooks/                   # useAuth, useBookings, useProfile, useVehicles, useDrivers, etc.
│   ├── layouts/                 # CustomerLayout, RiderLayout, ManagerLayout, AuthLayout
│   ├── pages/
│   │   ├── auth/                # Role-specific login, signup, forgot-password, 404
│   │   ├── customer/            # Landing, dashboard, book-ride, my-rides, ride/:id, payments, profile
│   │   ├── rider/               # Dashboard, requests, active-ride, earnings, history, vehicles, docs
│   │   └── manager/             # Overview, customers, drivers, bookings, vehicles, payments, coupons, settings
│   ├── routes/                  # ProtectedRoute, PublicRoute, RoleBasedRoute
│   ├── schemas/                 # Zod validation schemas
│   ├── services/                # Axios instance & modular API service files
│   ├── store/                   # Zustand auth, booking draft, and toast stores
│   ├── types/                   # TypeScript domain interfaces
│   └── utils/                   # Error normalization, formatters, demoAdapter
├── .env.example
└── package.json
```

---

## Application Routes

| Portal | Routes |
|---|---|
| **Customer** | `/`, `/customer/login`, `/customer/signup`, `/customer/forgot-password`, `/customer/dashboard`, `/customer/book-ride`, `/customer/my-rides`, `/customer/ride/:id`, `/customer/payments`, `/customer/profile`, `/customer/notifications`, `/customer/support` |
| **Rider / Driver** | `/rider/login`, `/rider/signup`, `/rider/forgot-password`, `/rider/dashboard`, `/rider/requests`, `/rider/active-ride`, `/rider/earnings`, `/rider/history`, `/rider/vehicles`, `/rider/documents`, `/rider/profile`, `/rider/notifications` |
| **Manager / Admin** | `/manager/login` *(no public signup)*, `/manager/dashboard`, `/manager/customers`, `/manager/drivers`, `/manager/drivers/:id`, `/manager/bookings`, `/manager/vehicles`, `/manager/payments`, `/manager/reports`, `/manager/coupons`, `/manager/reviews`, `/manager/support`, `/manager/settings` |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the project |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Deployment (Cloudflare Pages)

1. Connect this repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Set **Production branch** to `main`, **Build command** to `npm run build`, and **Build output directory** to `dist`.
3. Add `VITE_API_BASE_URL` (and optional `VITE_SENTRY_DSN`) in environment variables.
4. Every push to `main` will automatically build and deploy.
