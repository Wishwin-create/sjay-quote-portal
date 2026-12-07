# Client Quote & Lead Management Portal

A full-stack MERN application for S JAY Web Solutions. Prospective clients submit project inquiries through a public form, and internal staff sign in to an admin dashboard to search, filter and manage those leads.

## Features

**Public quote form**

- Responsive form: full name, email, phone (optional), project type, estimated budget (LKR or USD) and project description
- Client-side validation (react-hook-form + Zod) with accessible inline errors
- Strict server-side validation using the same rules, with field-level errors mapped back to the form
- Distinct confirmation state after a successful submission
- Rate limiting on the submission endpoint (10 requests per 15 minutes per IP)

**Admin dashboard (protected)**

- JWT stored in an HTTP-only cookie guards the dashboard and every admin API endpoint
- Search by client name or email, filter by status and project type, paginated
- Responsive table on desktop, cards on mobile
- Update a lead's status and internal follow-up notes, persisted to MongoDB

## Tech stack

| Layer    | Technology                                                                   |
| -------- | ---------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, react-hook-form, Zod |
| Backend  | Node.js, Express 5, Mongoose, Zod                                            |
| Database | MongoDB                                                                      |
| Auth     | JWT in an HTTP-only cookie, bcrypt password hashing                          |

## Prerequisites

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/Wishwin-create/sjay-quote-portal.git
cd sjay-quote-portal

cd server
npm install
cd ../client
npm install
cd ..
```

### 2. Configure the server

```bash
cd server
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
```

Edit `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. A secret can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

| Variable              | Description                                              | Default                                 |
| --------------------- | -------------------------------------------------------- | --------------------------------------- |
| `PORT`                | API port                                                 | `5000`                                  |
| `MONGODB_URI`         | MongoDB connection string                                | `mongodb://127.0.0.1:27017/sjay_portal` |
| `JWT_SECRET`          | Secret used to sign JWTs (required)                      | none                                    |
| `CLIENT_ORIGIN`       | Allowed CORS origin                                      | `http://localhost:5173`                 |
| `NODE_ENV`            | `development` or `production` (enables `secure` cookies) | `development`                           |
| `SEED_ADMIN_EMAIL`    | Email for the seeded admin (optional)                    | `admin@sjay.test`                       |
| `SEED_ADMIN_PASSWORD` | Password for the seeded admin (optional)                 | `Admin@12345`                           |

### 3. Seed the admin account

```bash
cd server
npm run seed
```

The script is idempotent: running it again skips creation if the admin already exists.

### 4. Run the app

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: client on http://localhost:5173
cd client
npm run dev
```

Open `http://localhost:5173`.

- Public quote form: `http://localhost:5173/`
- Admin login: `http://localhost:5173/admin/login`
- Dashboard: `http://localhost:5173/admin`

### Test administrator credentials

| Email             | Password      |
| ----------------- | ------------- |
| `admin@sjay.test` | `Admin@12345` |

These are for evaluation only. Change `SEED_ADMIN_PASSWORD` for any real deployment.

## API

All errors use one consistent shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": { "email": "Enter a valid email address" }
  }
}
```

| Method | Endpoint               | Access               | Description                                                           | Success |
| ------ | ---------------------- | -------------------- | --------------------------------------------------------------------- | ------- |
| POST   | `/api/leads`           | Public, rate limited | Submit a quote request                                                | 201     |
| POST   | `/api/auth/login`      | Public               | Sign in, sets the cookie                                              | 200     |
| POST   | `/api/auth/logout`     | Public               | Clears the cookie                                                     | 200     |
| GET    | `/api/auth/me`         | Admin                | Session check                                                         | 200     |
| GET    | `/api/admin/leads`     | Admin                | List leads. Query: `search`, `status`, `projectType`, `page`, `limit` | 200     |
| GET    | `/api/admin/leads/:id` | Admin                | Get one lead                                                          | 200     |
| PATCH  | `/api/admin/leads/:id` | Admin                | Update `status` and/or `internalNotes`                                | 200     |

Status codes: `400` validation, `401` missing or invalid session, `403` valid user without the admin role, `404` unknown lead or route, `429` rate limited, `500` unexpected error.

## Data models

**User**: `email` (unique, lowercase), `passwordHash` (bcrypt, cost 12), `role` (default `admin`), timestamps.

**Lead**: `fullName`, `email`, `phone` (optional), `projectType` (`Business Website`, `E-Commerce`, `Portfolio`, `Custom Web App`), `budget` (`amount`, `currency` of `LKR` or `USD`), `description`, `status` (`New`, `In Review`, `Quoted`, `Closed`, default `New`), `internalNotes`, timestamps.

## Architecture

```
client/src
  pages/        Home, QuoteForm, Login, Dashboard
  components/   ProtectedRoute, FilterBar, LeadList, LeadDrawer
  lib/          api.ts (fetch wrapper), schemas.ts (Zod), types.ts

server/src
  models/       Lead, User
  schemas/      lead.schema.js (Zod)
  middleware/   validate, requireAuth, errorHandler
  routes/       lead.routes, auth.routes, admin.routes
  scripts/      seed.js
```

- **Request flow:** route, then rate limiter (public route only), then `validate(schema)`, then handler, then model. Unexpected errors go to one central error handler.
- **Validation in layers:** Zod in the browser for fast feedback, Zod on the server as the real gate, and Mongoose schema rules as a last line of defense.
- **Secure by default:** `router.use(requireAuth)` guards the whole admin router, so a route added later is protected automatically.
- **Type safety:** the project types and statuses are defined once as `const` arrays, and the TypeScript types and Zod enums derive from them.
- **Server-side search and filtering:** the dashboard sends query parameters and MongoDB does the work. The search string is regex-escaped before use.

## Intentional trade-offs

- **JWT in an HTTP-only cookie** instead of `localStorage`, so a script injected into the page cannot read the session token. The cookie uses `sameSite: "lax"`, and `secure` in production.
- **Vite dev proxy** forwards `/api` to Express, so the browser sees a single origin and cookies work without cross-site settings. A production deployment should serve both behind one domain, or configure CORS with credentials.
- **In-memory rate limiter:** simple and dependency-free, but the counters reset when the server restarts and are not shared across multiple instances. A shared store such as Redis would be needed for that.
- **Single admin role and no refresh tokens:** sessions last one day, then the admin signs in again. This keeps the auth flow small and easy to reason about.
- **No CSRF token:** the cookie's `sameSite: "lax"` setting limits cross-site requests, which is adequate for this scope.
- **Regex search without a text index:** fine for a small dataset. For many thousands of leads, a MongoDB text or Atlas Search index would be better.
- **Dashboard edits do not re-filter the list:** after changing a lead's status, it stays visible until the next fetch, which avoids rows jumping while an admin works.
- **Seeded credentials are documented:** the default password is for evaluation only.

## Optional enhancement

**Spam protection:** API rate limiting on the public submission endpoint (`express-rate-limit`, 10 requests per 15 minutes per IP, answering `429` with the standard error shape).
