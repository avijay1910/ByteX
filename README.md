# ByteX - E-Learning Platform

ByteX is a modern, full-stack e-learning platform where students can browse, buy, and watch courses, and admins can manage content.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL, Prisma ORM
- **Payment**: Stripe
- **Auth**: JWT, bcrypt

## Prerequisites

- Node.js (v18+)
- PostgreSQL (Local or Cloud)
- Stripe Account (for payments)

## Setup Instructions

### 1. Clone & Install

```bash
# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
```

### 2. Environment Variables

**Backend (`backend/.env`)**
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/bytex?schema=public"
JWT_SECRET="your_jwt_secret"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
FRONTEND_URL="http://localhost:3000"
```

**Frontend (`frontend/.env.local`)**
```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
```

### 3. Database Setup

```bash
cd backend
# Run Migrations
npx prisma migrate dev --name init

# Seed Database (Sample Data)
npx prisma db seed
```

### 4. Run Locally

**Backend**
```bash
cd backend
npm run dev
```

**Frontend**
```bash
cd frontend
npm run dev
```

## Features & Testing

### Authentication
- **Student**: Register/Login. Access Dashboard and Courses.
- **Admin**: Login. Access Admin Dashboard.
- **Test Accounts**:
  - Admin: `admin@bytex.com` / `password123`
  - Student: `student@bytex.com` / `password123`

### Payments (Stripe)
- Use Stripe Test Cards (e.g., `4242 4242 4242 4242`) to purchase courses.
- Use Coupon `WELCOME20` for 20% off.

### Course Player
- Enrolled students can watch YouTube-embedded lessons.
- Progress is tracked automatically.

## Project Structure

- `backend/src`: Express API (Controllers, Routes, Middleware)
- `backend/prisma`: Database Schema and Seeds
- `frontend/src/app`: Next.js Pages (App Router)
- `frontend/src/components`: Reusable UI Components
- `frontend/src/context`: Global State (Auth)

////// ------------- VIJAY ----------------/////////
