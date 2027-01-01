# Campus Help Desk – Student Complaint Management System
Students file complaints and track them; admins manage them.

## Features
- Student registration and login (bcrypt hashing, JWT, rate limiting)
- Role-based student and admin dashboards with statistics and Recharts charts
- Submit, view, track, search and filter complaints
- Admin: filter, change status, delete
- Responsive layout, validation and error handling

## Technology stack
React + Vite, React Router, Axios, Recharts · Node, Express 5, Mongoose, MongoDB Atlas, JWT, bcryptjs

## How it works
React (`pages/`) calls the API through Axios (`services/api.js`), which attaches your token. Express `routes/` pick a controller; `middleware/auth.js` first checks who you are and your role; `controllers/` read and write MongoDB through `models/`.

## Folder structure
```
campus-help-desk/
  client/   index.html, package.json, vite.config.js, vercel.json
    src/    App.jsx, main.jsx
      components/  Layout, StatusBadge
      pages/       AuthPage, Dashboard, Complaints, NewComplaint
      context/     AuthContext
      services/    api.js, options.js
      assets/      styles.css
  server/   server.js, package.json
      config/ controllers/ middleware/ models/ routes/
  README.md  .gitignore  .env.example
```

## Installation
Needs Node 20+ and a free MongoDB Atlas cluster.
1. In Atlas: create a cluster and a database user, add your IP under Network Access, copy the connection string.
2. Create `server/.env` and `client/.env` using `.env.example` (each file gets its own section).
3. Backend:
```bash
cd server
npm install
npm run seed   # creates the admin
npm run dev
```
4. Frontend, in a second terminal:
```bash
cd client
npm install
npm run dev    # http://localhost:5173
```

## Environment variables
| Name | Where | Purpose |
|---|---|---|
| MONGO_URI | server | Atlas connection string |
| JWT_SECRET | server | Signs tokens. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| CLIENT_URL | server | Frontend origin, no trailing slash |
| ADMIN_EMAIL, ADMIN_PASSWORD | server | Used by `npm run seed` |
| PORT | server | Default 5000 |
| VITE_API_URL | client | API address ending in `/api` |

## API (base `/api`)
Protected routes need `Authorization: Bearer <token>`.

| Method | Path | Access | Body / query |
|---|---|---|---|
| GET | /health | public | |
| POST | /auth/register | public | name, email, rollNumber, password |
| POST | /auth/login | public | email, password |
| GET | /auth/me | logged in | |
| GET | /complaints | logged in (students see own) | search, category, priority, status |
| GET | /complaints/stats | logged in | |
| POST | /complaints | student | title, description, category, priority |
| PATCH | /complaints/:id/status | admin | status |
| DELETE | /complaints/:id | admin | |

## Manual test checklist
- [ ] Register, log out, log in
- [ ] Submit a complaint; search and filter it
- [ ] Log in as admin; change its status; delete another
- [ ] Student sees the new status under Track
- [ ] Student cannot open `/admin`; admin API calls with a student token return 403
- [ ] Layout works at phone width

## Screenshots
Add your own captures of the running app in `screenshots/` (login, student dashboard, complaint form, admin table), then link them here, e.g. `![Login](screenshots/login.png)`.

## Deployment
**GitHub:** `git init && git add . && git commit -m "Campus Help Desk" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`

1. **Atlas:** allow Render to connect under Network Access (0.0.0.0/0 is simplest for a demo; use a strong database password).
2. **Render** (Web Service): root directory `server`, build `npm install`, start `npm start`, add the server variables (not PORT). Seed the admin by running `npm run seed` locally against the same MONGO_URI.
3. **Vercel:** root directory `client`, preset Vite, set `VITE_API_URL=https://YOUR-APP.onrender.com/api`, deploy.
4. Set `CLIENT_URL` on Render to your Vercel URL and redeploy.
