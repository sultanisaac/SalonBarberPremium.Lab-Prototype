# Salon Barber Premium

A premium, modern web application prototype built for a high-end salon and barbershop. This project integrates a full e-commerce storefront, an online booking system, and a comprehensive administrative dashboard.

## Key Features

### 🛒 E-Commerce Storefront (`/store`)
- **Product Catalog:** Browse premium grooming and salon products with detailed product modals.
- **Cart & Checkout:** Integrated checkout flow with shipping rate calculation (Biteship) and payment processing (Xendit).
- **Mobile-Optimized:** Swipe-to-change category navigation and smooth-scrolling menus.

### 📅 Booking System (`/book`)
- **Meet Your Stylist:** Dynamic team roster featuring specialized salon professionals.
- **Service Selection:** Seamless scheduling flow to book appointments with preferred stylists.

### ⚙️ Admin Dashboard (`/admin`)
- **Product Management:** Full CRUD capabilities to manage store inventory, featuring a responsive 2-column grid and real-time search.
- **Order Management:** Track and process customer orders.
- **Database Integration:** Powered by Vercel KV for fast, edge-ready data storage.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS / Vanilla CSS
- **Database:** Vercel KV (Redis)
- **Payments:** Xendit
- **Shipping:** Biteship
- **Deployment:** Vercel

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

To run this project locally, you will need to set up the following environment variables. Create a `.env.local` file in the root directory:

```env
# KV Database
KV_URL=
KV_REST_API_URL=
KV_REST_API_TOKEN=
KV_REST_API_READ_ONLY_TOKEN=

# Xendit (Payments)
XENDIT_API_KEY=

# Biteship (Shipping)
BITESHIP_API_KEY=
```

## Deployment

The easiest way to deploy this Next.js app is to use the [Vercel Platform](https://vercel.com/new). Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
