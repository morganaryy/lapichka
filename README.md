# PawHaven — Pet Adoption Management System

A complete, simple MVP web application for a pet adoption shelter. Visitors can browse and search animals, registered adopters can save favorites and submit adoption requests, and administrators can manage listings, review applications, approve new accounts, and view reports.

Built as a thesis MVP with **React + Vite + Tailwind CSS** on the frontend and **Express** on the backend. It runs out of the box with a built-in demo database and can be switched to **Supabase** by filling in `.env`.

---

## Features

### Guest
- Browse all published animals with photos, gallery, facts, description, view count, and publication date
- Search by name, breed, colors, or description; filter by species, breed, gender, age group, size, and adoption status; sort by newest, oldest, most viewed, or name
- View animal details, sign-in prompts, and the "How adoption works" guide

### Registered adopter (`user`)
- Register (account stays `pending` until an administrator approves it), sign in/out, recover password
- Edit profile details (name, phone, city, bio)
- Save/remove favorites
- Submit adoption requests with housing information, experience, and an optional comment
- Track every application's status (`Pending`, `Approved`, `Rejected`)

### Administrator (`admin`)
- Dashboard reports: published animals, adopted animals, active applications, registered users, adoptions by species, most-viewed listings, pending applications
- Notification bell: unread badge + in-app notifications whenever a new adoption request is submitted
- Manage animals: add, edit, delete, mark as adopted (auto-rejects other pending applications)
- Manage applications: review applicant details, approve or reject; approval marks the animal `Adopted` and auto-rejects other pending requests for that animal
- Manage users: approve/reject pending registrations, activate/deactivate accounts, change roles, delete accounts (own account is protected)

### Minimum data model
`roles`, `profiles` (users), `animals`, `adoption_requests`, `favorites`, `notifications`.

Animal fields: name, species, breed, gender, age, size, colors, description, adoption status, photo + gallery, publication date, views.

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS v4, lucide-react icons |
| Backend | Node.js, Express 5, dotenv |
| Demo database | In-memory store (resets on server restart), scrypt password hashing |
| Cloud database (optional) | Supabase (PostgreSQL + Auth) via `@supabase/supabase-js` |

All application data and authentication flow through the Express API (`/api`); the browser never calls Supabase directly.

---

## Quick start (demo mode)

Requires Node.js 20+.

```bash
npm run install:all   # installs root, server, and client dependencies
npm run dev           # starts API (:3001) and Vite dev server (:5173) together
```

Open **http://localhost:5173**.

On first run, make sure `server/.env` exists. If it is missing, copy `server/.env.example` to `server/.env`. With the Supabase values left empty, the app runs in **demo mode**.

### Demo accounts

| Role | Name | Email | Password | Notes |
| --- | --- | --- | --- | --- |
| Administrator | Maya Thompson | `admin@pawhaven.local` | `admin123` | Full admin dashboard |
| Adopter | Alex Morgan | `adopter@example.com` | `adopter123` | Has favorites and 2 applications |
| Adopter | Jamie Rivera | `jamie@example.com` | `jamie123` | Has favorites and 2 applications |
| Pending adopter | Jordan Lee | `pending@example.com` | `pending123` | Sign-in is blocked until an admin approves the account |

The sign-in page lists the main demo accounts with a one-click **Use** button when demo mode is on. Demo data (users, animals, requests, favorites, notifications) resets whenever the server restarts.

---

## Using Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run `server/supabase/schema.sql`, then `server/supabase/seed.sql`.
3. Create your administrator:
   - Go to **Authentication → Users → Add user**, enter an email and password, and enable **Auto Confirm User**.
   - Copy the new user's UUID.
   - Run this in the SQL Editor (replace the placeholder and details):
     ```sql
     insert into public.profiles (id, first_name, last_name, email, role, status)
     values ('<paste-auth-user-uuid>', 'Maya', 'Thompson', 'admin@example.com', 'admin', 'active');
     ```
4. In **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (or your deployed URL).
   - Add `http://localhost:5173/reset-password` to **Redirect URLs** (and the deployed equivalent).
5. Fill in `server/.env`:
   ```env
   PORT=3001
   CLIENT_URL=http://localhost:5173

   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your-anon-public-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   The server switches to Supabase only when all three Supabase values are set. Keep the service role key server-side — never put it in client code or commit `.env`.
6. Restart the server. `GET /api/config` should return `"demoMode": false`.

New adopters register in the app as `pending` and can sign in only after an administrator approves them under **Admin → Users**.

### Password recovery note

This MVP does not send email. In demo mode the API returns a reset link that the Forgot Password page shows directly. In Supabase mode the API uses `auth.admin.generateLink({ type: "recovery" })` and also returns the recovery link to be displayed on the page. Opening the link redirects to `/reset-password#access_token=...`, where the new password is saved. Wiring a real email provider (e.g. Supabase SMTP or your own mail service) is the natural next step.

---

## Production build

```bash
npm run build   # builds the React app into client/dist
npm start       # starts Express on :3001, serving /api and client/dist
```

If `client/dist` exists, Express serves the SPA and provides a fallback to `index.html` for client-side routes. Open **http://localhost:3001**. Make sure `CLIENT_URL` matches the URL you use in the browser so password reset links point to the right place.

---

## Project structure

```
.
├── package.json                 root scripts (dev, build, start, install:all)
├── client/
│   ├── index.html
│   ├── public/images/pets/      bundled pet photos (23 JPGs)
│   └── src/
│       ├── components/          Navbar, Footer, Layout, cards, modals, guards...
│       ├── context/             AuthContext, ToastContext
│       ├── hooks/               useFavorites
│       ├── lib/                 api wrapper, formatting helpers
│       ├── pages/               Home, AnimalDetail, auth, Favorites, Applications, Profile...
│       │   └── admin/           AdminLayout, Dashboard, Animals, Applications, Users
│       ├── App.jsx              routes
│       ├── main.jsx             providers + router
│       └── index.css            Tailwind v4 theme and shared component classes
└── server/
    ├── index.js                 Express API, validation, auth middleware, static serving
    ├── demoStore.js             in-memory demo database + seed data
    ├── supabaseStore.js         Supabase data + auth implementation
    ├── http.js                  HttpError helper
    ├── .env.example
    └── supabase/
        ├── schema.sql           tables, constraints, indexes, RLS
        └── seed.sql             12 sample animal listings
```

Both stores implement the same interface, so `server/index.js` is identical in demo and Supabase modes.

---

## API overview

Base URL: `/api`. Errors return `{ "error": "message" }` with appropriate HTTP status. Authenticated requests send `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/config` | public | Mode flag and demo accounts |
| POST | `/auth/register` | public | Create pending adopter account |
| POST | `/auth/login` | public | Sign in (blocked while pending/rejected) |
| POST | `/auth/logout` | token | End session |
| GET | `/auth/me` | token | Current user |
| POST | `/auth/forgot-password` | public | Create password reset link |
| POST | `/auth/reset-password` | public | Set new password |
| PUT | `/profile` | token | Update own profile |
| GET | `/animals` | public | List animals (newest first) |
| GET | `/animals/:id` | public | Animal details |
| POST | `/animals/:id/view` | public | Increment view count |
| POST | `/animals` | admin | Create listing |
| PUT | `/animals/:id` | admin | Update listing (marking `Adopted` rejects pending requests) |
| DELETE | `/animals/:id` | admin | Delete listing |
| GET | `/favorites` | token | Own favorite animals |
| POST | `/favorites` | token | Add favorite `{ animalId }` |
| DELETE | `/favorites/:animalId` | token | Remove favorite |
| GET | `/requests/mine` | token | Own adoption requests |
| POST | `/requests` | adopter | Submit request `{ animalId, housing, experience, comment }` |
| GET | `/requests` | admin | All applications |
| PATCH | `/requests/:id/status` | admin | Approve/reject (approval marks animal adopted, rejects other pending requests) |
| GET | `/notifications` | token | Own notifications |
| PATCH | `/notifications/:id/read` | token | Mark one read |
| POST | `/notifications/read-all` | token | Mark all read |
| GET | `/stats` | admin | Reports and statistics |
| GET | `/users` | admin | List users |
| PATCH | `/users/:id/status` | admin | Approve / reject / deactivate account |
| PATCH | `/users/:id/role` | admin | Change role |
| DELETE | `/users/:id` | admin | Delete user |

Business rules enforced by the server:
- Registration is always role `user`, status `pending`; admin approval is required before login.
- Only adopters (`user`) can submit adoption requests; admins manage them.
- One active (`Pending`/`Approved`) request per adopter per animal; requests for adopted animals are refused.
- Approving a request or marking an animal `Adopted` sets the animal to `Adopted` and rejects remaining pending requests for that animal.
- Each new request creates an unread notification for every active administrator.
- Admins cannot change their own status or role, or delete their own account.

---

## Verification checklist

- `npm run build` succeeds and `npm run lint` reports no errors.
- Demo mode: register → pending login blocked → admin approves → sign in → favorite → submit request → admin sees notification → approve/reject → adopter sees updated status.
- Forgot password → open reset link → set new password → sign in with the new password.
- Admin: add/edit/delete animal, mark adopted, approve/reject applications, approve/reject users, view reports.
