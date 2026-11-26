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
```

Then run:
```bash
npx prisma generate
npx prisma migrate dev --name init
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

## 4. Important production note
XAMPP is for local development only. Do not expose your XAMPP computer/MySQL server directly to the public internet. For online deployment, use:
- Frontend: Vercel
- Backend API: Render
- Database: a managed MySQL provider with backups and SSL

Set production environment variables on the hosting providers. Never commit `.env` files or real credentials.

## Current starter scope
This is the foundation only: app shell, API health endpoint, Prisma data model, and setup documentation. Authentication, email verification, book CRUD, student portal, borrowing workflow, admin controls, analytics, and production deployment will be implemented and tested in subsequent stages.
