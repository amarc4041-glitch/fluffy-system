# Claim UPI — Demo (Node + Express + SQLite)

## What's included
- Frontend: `public/index.html` (user) and `public/admin.html` (admin)
- Backend: `server.js`
- DB init script: `db_init.js`
- package.json

## Quick start (local)
1. Install Node.js (14+)
2. In project folder run:
   - `npm install`
   - `npm run init-db`  (creates data.db and sample channels)
   - `npm start`
3. Open `http://localhost:3000/` for user page and `http://localhost:3000/admin.html` for admin.

Admin default credentials (Basic Auth): `admin` / `mala`

## Notes
- Admin panel uses Basic Auth. For production, secure properly.
- The frontend Get Reward button POSTs to `/api/claim`.