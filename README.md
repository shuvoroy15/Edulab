# EDULAB — University Library Management System

JavaScript full-stack project:

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: MySQL with Prisma ORM
- Email: Brevo SMTP
- Deployment targets: Netlify (frontend), Railway (API and MySQL)

## Local development

Requirements: Node.js 20+, npm, and a MySQL database.

1. Create a local database named `edulab`.
2. In `server`, copy `.env.example` to `.env` and set `DATABASE_URL`, `JWT_SECRET`, `OTP_SECRET`, `FRONTEND_URL`, and the Brevo sender/SMTP values.
3. In `client`, copy `.env.example` to `.env`. Its default API URL is `http://localhost:5000/api`. Local Vite development and local builds use this URL; production builds on CI require an explicit HTTPS `VITE_API_URL` ending in `/api`.
4. Install dependencies and generate Prisma Client:

   ```sh
   cd server
   npm ci
   npm run prisma:generate
   npx prisma db push
   npm test
   npm run dev
   ```

   Use `db push` only with a new or disposable local development database.
   Never use it to synchronize a production database.

   In another terminal:

   ```sh
   cd client
   npm ci
   npm run dev
   ```

Never commit `.env` files or put credentials in this document.

## Netlify frontend

The root `netlify.toml` sets the client directory as the site base, builds with
`npm ci && npm run build`, publishes `dist`, and rewrites client-side routes to
the SPA entry point.

In the Netlify site dashboard, configure the environment variable
`VITE_API_URL` to the public HTTPS API base URL ending in `/api`, for example
`https://<your-railway-domain>/api`. The production build fails if this
variable is missing, is not HTTPS, or does not end in `/api`.

## Railway API and database

Create a Railway service from this repository and set its root directory to
`/server`. The service uses `server/railway.json` to generate Prisma Client,
start the API, check `/api/health`, and restart on failure.

Configure these variables in the Railway service settings (do not put actual
values in source control):

- `DATABASE_URL`: reference the MySQL service's `MYSQL_URL` variable, for
  example `${{MySQL.MYSQL_URL}}` when the database service is named `MySQL`
- `JWT_SECRET`: long, random secret
- `FRONTEND_URL`: exact public Netlify site origin, using HTTPS
- `NODE_ENV`: `production`
- `BREVO_SMTP_HOST`, `BREVO_SMTP_PORT`, `BREVO_SMTP_USER`, `BREVO_SMTP_PASS`
- `EMAIL_FROM_ADDRESS` and optionally `EMAIL_FROM_NAME`
- `PORT`: normally supplied by Railway

The API fails at startup if production `FRONTEND_URL` is missing or not HTTPS,
or if `JWT_SECRET` is shorter than 32 bytes.
Credentialed CORS and email action URLs both use this origin. Configure
`VITE_API_URL` in Netlify to point to this API.

Profile photo uploads require the Cloudinary credentials listed in
`server/.env.example`; the current implementation does not store photos on the
local filesystem. Configure Cloudinary before testing registration with a photo
or profile photo updates.

## Prisma migration safety

Production deployment does not automatically run migrations. The tracked
`prisma/migrations/0_init/migration.sql` is empty, while `server/init.sql` is an
untracked SQL file. `prisma/initial-schema.migration-draft.sql` is a
schema-derived review draft outside Prisma's executable migrations directory.
Do not execute the draft or apply migrations to a production database until its
schema and `_prisma_migrations` history have been checked and a backup exists.
The `npm run prisma:deploy` command applies pending migrations; run it only after
the migration has been reviewed and the database owner has approved the change.
Do not use `prisma migrate reset` against any persistent database.

## Implemented scope and known gaps

The frontend currently provides a sample-content library landing page and
student authentication screens. The API implements student registration, email verification/resend,
login/session/logout, password reset, profile-field updates, and profile photo
upload. Book catalog CRUD, borrowing workflows, admin controls, and analytics
are not implemented.
