# FixMate Client

FixMate is a repair-service booking platform for smart devices and home appliances. Customers browse approved local services, send a repair request, track work, and pay through Stripe after completion. Technicians manage listings and jobs; admins review services, users, bookings, and payments.

**Live site:** https://fixmate-client-eta-gold.vercel.app

**API:** https://fixmate-server-kappa.vercel.app

## Test credentials

| Role | Email | Password |
| --- | --- | --- |
| Technician 1 | `technician.one@example.test` | `Tech1234` |
| Technician 2 | `technician.two@example.test` | `Tech4321` |
| Customer | `customer@example.test` | `Customer1234` |

Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC.

## Stack

Next.js 16 App Router, React 19, TypeScript, BetterAuth with MongoDB, Express API, MongoDB, ImgBB, Stripe Checkout, Recharts, and Sonner.

## Direct npm packages

| Package | Purpose |
| --- | --- |
| `@base-ui/react` | Accessible component primitives |
| `@better-auth/mongo-adapter` | BetterAuth MongoDB persistence |
| `better-auth` | Email/password accounts and sessions |
| `class-variance-authority` | Typed component variants |
| `cn` | Class-name helper |
| `lucide-react` | Interface icons |
| `mongodb` | BetterAuth database connection |
| `next` | App Router, server rendering, and production server |
| `next-themes` | Theme provider |
| `react`, `react-dom` | UI runtime |
| `recharts` | Responsive dashboard charts |
| `shadcn` | UI component tooling (CLI is not used by the app) |
| `sonner` | Toast notifications |
| `tw-animate-css` | Utility animations |
| `@tailwindcss/postcss` | Tailwind CSS build integration |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript platform types |
| `eslint`, `eslint-config-next` | Linting and Next.js rules |
| `prettier`, `prettier-plugin-tailwindcss` | Formatting |
| `tailwindcss` | Utility CSS framework |
| `typescript` | Type checking and compilation |

## Local setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and configure BetterAuth, MongoDB, JWT, and API values. Never commit `.env.local` or real credentials.
3. In the sibling server repo, configure its local `.env` with the same MongoDB database and `JWT_SECRET`, plus the desired Stripe and ImgBB test keys.
4. Install and start the API first, then start the client:

   ```bash
   # In fixmate-server
   npm ci
   npm run dev

   # In fixmate-client
   npm ci
   npm run dev
   ```

5. Open http://localhost:3000. The API health check is http://localhost:5000/api/health.

## Environment values

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB URI used by BetterAuth (the restricted `auth` identity) |
| `MONGODB_DB` | Shared Mongo database name; use the server’s `MONGODB_DB` value |
| `BETTER_AUTH_SECRET` | Random server-only BetterAuth signing secret |
| `BETTER_AUTH_URL` | BetterAuth server base URL |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Comma-separated allowed client origins |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Browser-visible BetterAuth origin |
| `JWT_SECRET` | Shared client/server secret for short-lived API tokens |
| `NEXT_PUBLIC_API_URL` | Express API origin |

The client and API must point to the same MongoDB database. Keep `JWT_SECRET` identical in both deployments, and use a separate `BETTER_AUTH_SECRET`. Set public values only for URLs; do not expose either secret through a `NEXT_PUBLIC_` variable.

## Demo accounts and seed data

Configure `SEED_ADMIN_*`, `SEED_TECH_ONE_*`, `SEED_TECH_TWO_*`, and `SEED_CUSTOMER_*` in the server environment. Start the client and API against the same database, then run `npm run seed` from the server repository. This creates two technicians, an admin, a customer, 12 approved listings across all seven categories, and booking examples covering each workflow and payment state.

| Role | Email | Password |
| --- | --- | --- |
| Technician 1 | `technician.one@example.test` | `Tech1234` |
| Technician 2 | `technician.two@example.test` | `Tech4321` |
| Customer | `customer@example.test` | `Customer1234` |

Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC.

The server seed script never prints passwords. Admin access can also be assigned manually in the shared BetterAuth `user` collection.

## Features

- Public home, services search/filter/sort, service details, and About pages.
- BetterAuth sign-up/sign-in with customer and technician roles, safe `next` redirects, and role-based dashboards.
- Customer booking timeline, request cancellation before acceptance, payment eligibility display, Stripe Checkout, and payment receipts.
- Technician service creation/edit/review, availability controls, and guarded booking status updates.
- Admin user/role management, service moderation, booking filters, payment history, and revenue totals.
- Image uploads through the API to ImgBB; API routes validate ownership, roles, booking state, profile fields, and upload type/size.
- Responsive dashboards with role-specific charts, mobile table cards, loading/error/empty states, and toast notifications.

## API usage

The client calls the server at `NEXT_PUBLIC_API_URL`. Public endpoints include `GET /api/services` and `GET /api/services/:id`. The client exchanges the BetterAuth session for a short-lived HMAC token through its same-origin `/api/token` route, then sends that token in the API `Authorization` header. Customer, technician, and admin API routes enforce role checks and ownership on the server.

The server repository README lists all routes, state transitions, webhook setup, and test commands.

## Commands

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm run start
```

Lint reports image-optimization warnings for externally hosted photos and no lint errors.

## Deployment

Deploy this Next.js app to Vercel and set server-only values for BetterAuth MongoDB/secret and `JWT_SECRET`. Set `BETTER_AUTH_URL` and `BETTER_AUTH_TRUSTED_ORIGINS` to the production client origin, `NEXT_PUBLIC_BETTER_AUTH_URL` to the auth origin, and `NEXT_PUBLIC_API_URL` to the deployed server origin. Configure the server’s `CLIENT_URL` with the production client origin. Both services must use the same MongoDB database and shared `JWT_SECRET`.

For Stripe test payments, set test keys on the API and configure a test-mode webhook at `https://<server-host>/api/payments/webhook` for `checkout.session.completed`. Store the endpoint signing secret as `STRIPE_WEBHOOK_SECRET`. Run the seed script against production only with private demo account credentials and the intended production database.

## Repositories

- Client: https://github.com/Jafor07/fixmate-client
- Server: https://github.com/Jafor07/fixmate-server
