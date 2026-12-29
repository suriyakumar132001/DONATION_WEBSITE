# Sudalaimadan Swamy Temple – Kumbabishekam Donation Website

React + Vite + Tailwind + Framer Motion (client) · Node + Express + MySQL (server).
The site opens in Tamil by default (தமிழ் / English toggle in the top bar).

## Run locally
```
npm run install:all
copy server\.env.example server\.env      # fill in values
npm run dev                               # site: http://localhost:5173  admin: /admin
```
Without `DATABASE_URL` the server uses a temporary local MySQL that loses its data on restart (development only);
the admin password is printed once in the console. Set `DATABASE_URL`, `JWT_SECRET`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD` before real use.

## Production
```
npm run build
set NODE_ENV=production && npm start      # serves API + built site; redirects to HTTPS (put behind a TLS proxy)
```

## What you must add (via Admin → Website Content)
Hero photo, gallery photos, your original UPI QR image, UPI ID, account name, fund target,
about-temple text and contact details. Nothing is pre-filled or invented; the QR is shown exactly as uploaded.

## Payment rules built in
Every submission is PENDING until an admin marks it VERIFIED after checking the bank/UPI statement.
Totals and progress count VERIFIED only. Duplicate transaction IDs are rejected.
Screenshots are private (admin-only, authenticated route). Mobile, email, txn ID are never public.
