# VeloRide — Ride Booking Platform Frontend

Modern, responsive React + TypeScript frontend for the VeloRide ride-booking platform, supporting **Customer**, **Rider (Driver)**, and **Manager (Admin)** portals.

## Tech Stack

- **Framework**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui (Radix primitives) + Lucide React
- **Routing**: React Router DOM v7 (with `ProtectedRoute`, `PublicRoute`, `RoleBasedRoute`)
- **API & State**: Axios (centralized interceptors + single-flight refresh) + Native React Hooks + Zustand
- **Forms & Validation**: React Hook Form + Zod
- **Maps**: React Leaflet + OpenStreetMap
- **Charts & Monitoring**: Recharts + Sentry

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Update `VITE_API_BASE_URL` to point to your running backend API server (default `http://localhost:8000`).

3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run typecheck` — Run TypeScript type checking
- `npm run lint` — Run ESLint
- `npm run build` — Build production bundle

## Role Portals

- **Customer**: `/` (Landing), `/customer/login`, `/customer/signup`, `/customer/dashboard`, `/customer/book-ride`, `/customer/my-rides`, `/customer/ride/:id`, `/customer/payments`, `/customer/profile`, `/customer/notifications`, `/customer/support`
- **Rider / Driver**: `/rider/login`, `/rider/signup`, `/rider/dashboard`, `/rider/requests`, `/rider/active-ride`, `/rider/earnings`, `/rider/history`, `/rider/vehicles`, `/rider/documents`, `/rider/profile`, `/rider/notifications`
- **Manager / Admin**: `/manager/login`, `/manager/dashboard`, `/manager/customers`, `/manager/drivers`, `/manager/drivers/:id`, `/manager/bookings`, `/manager/vehicles`, `/manager/payments`, `/manager/reports`, `/manager/coupons`, `/manager/reviews`, `/manager/support`, `/manager/settings`
