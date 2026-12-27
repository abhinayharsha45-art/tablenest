# TableNest

A multi-restaurant table booking platform built with the **MERN stack** (MongoDB, Express, React, Node.js).
Diners find restaurants and reserve seats, owners manage their restaurant and bookings, and an admin approves listings.

## Live demo

- **Website:** https://tablenest-virid.vercel.app
- **API:** https://tablenest-backend-79pv.onrender.com

The backend runs on Render's free plan and sleeps when idle, so the first load can take about a minute.

## Features

- Signup / login with JWT-based auth (customer, restaurant owner, admin)
- Search by keyword and city, filter by cuisine and price, sort
- Live seat availability; seats cannot be double-booked
- Reserve with occasion and requests; upcoming bookings, history, cancel
- Owners: register a restaurant with a photo (Cloudinary), set capacity and time slots, complete or cancel bookings
- Admin: approve, reject, suspend and restore restaurants; analytics
- Newsletter sign-up

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (via Mongoose) |
| Auth | JWT + bcrypt.js |
| Image uploads | Cloudinary + Multer |
| Deployment | Vercel (frontend) + Render (backend) |

## Project structure

```
TableNest/
  backend/    Express API: config, middleware, models, routes, utils
  frontend/   React app: api, context, components, pages
```

## Quick start (local)

Needs Node.js 20.19 or newer, a MongoDB Atlas connection string and a Cloudinary account.

**Terminal 1, backend** (http://localhost:5050)

```bash
cd backend
cp .env.example .env     # first time only: fill in MongoDB, JWT_SECRET and Cloudinary values
npm install
npm run dev
```

**Terminal 2, frontend** (http://localhost:5174)

```bash
cd frontend
cp .env.example .env     # first time only
npm install
npm run dev
```

In VS Code, `Cmd+Shift+B` opens both terminals for you.

## Demo accounts (only when `SEED_DEMO=true`)

`guest@tablenest.test`, `owner@tablenest.test`, `admin@tablenest.test`. The password is `DEMO_PASSWORD` in `backend/.env`.

## Deployment

1. Push to a new GitHub repository (`.env` files are ignored).
2. **Render** web service: root directory `backend`, build `npm install`, start `npm start`.
   Set `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
   `CLIENT_URL`, `SEED_DEMO=false` and `TZ=Asia/Kolkata` (booking times are local times).
3. **Vercel**: root directory `frontend`, set `VITE_API_URL` to `https://<your-render-url>/api`.
   `vercel.json` makes direct links to pages work.
4. Set `CLIENT_URL` on Render to the Vercel address (no trailing slash).
5. In Atlas, Network Access must allow Render (`0.0.0.0/0` on the free tier).
