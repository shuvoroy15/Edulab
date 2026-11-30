# Edulab — University Library Management System

JavaScript-only full-stack starter for Edulab.

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: MySQL + Prisma ORM
- Local database: XAMPP MySQL
- Production target: Vercel (frontend) + Render (API) + managed MySQL

## Requirements
- Node.js 20+
- XAMPP (MySQL)
- VS Code

## 1. Create the local database
1. Start Apache (optional) and MySQL in XAMPP.
2. Open phpMyAdmin at `http://localhost/phpmyadmin`.
3. Create a database named `edulab`.
4. Keep MySQL credentials ready (commonly user `root`, blank password in a default XAMPP setup).

## 2. Configure the backend
```bash
cd server
npm install
copy .env.example .env
```
On macOS/Linux use `cp .env.example .env`.

Update `DATABASE_URL` in `server/.env`:
```env
DATABASE_URL="mysql://root:@localhost:3306/edulab"
JWT_SECRET="replace-with-a-long-random-secret"
CLIENT_URL="http://localhost:5173"
PORT=5000
BREVO_SMTP_HOST="smtp-relay.brevo.com"
BREVO_SMTP_PORT=587
BREVO_SMTP_USER="your-brevo-smtp-login"
BREVO_SMTP_PASS="your-brevo-smtp-key"
EMAIL_FROM_ADDRESS="verified-sender@example.com"
```

Then run:
```bash
npx prisma generate
npx prisma migrate dev --name init
npm test
npm run dev
```

## 3. Configure the frontend
Open a second terminal:
```bash
cd client
npm install
copy .env.example .env
npm run dev
```
Open `http://localhost:5173`.

The client `.env.example` sets `VITE_API_URL` to `http://localhost:5000/api`.
Use the server `.env.example` and client `.env.example` as templates; never
commit real credentials. Configure `CLIENT_URL` to the exact deployed frontend
origin so email links, credentialed requests, and cookie-origin checks agree.

## 4. Important production note
XAMPP is for local development only. Do not expose your XAMPP computer/MySQL server directly to the public internet. For online deployment, use:
- Frontend: Vercel
- Backend API: Render
- Database: a managed MySQL provider with backups and SSL

Set production environment variables on the hosting providers. Never commit `.env` files or real credentials.

## Current implementation scope
The frontend includes the public library homepage and student authentication
screens. The API includes student registration, Brevo email verification and
resend, login/session/logout, password reset, and profile-photo upload. Book
catalog CRUD, profile-field editing, borrowing workflows, admin controls, and
analytics are not currently implemented.
