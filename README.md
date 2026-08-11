# Deltivex Workspace

Internal company workspace for Deltivex Technologies — Phase 1 MVP.

- **Frontend:** React + Vite + Tailwind → intended for `workspace.deltivex.com`
- **Backend:** Node.js + Express + MongoDB → intended for `api.deltivex.com`

This repo contains two independent apps: `client/` and `server/`. Deploy them separately, same as any MERN app split across two domains.

---

## What's implemented (Phase 1)

- Email + password login via HTTP-only cookie sessions (never localStorage)
- Forgot / reset / change password flows
- Centralized RBAC: `founder`, `admin`, `manager`, `employee`, `intern`, mapped to granular permissions in **one file** (`server/src/utils/permissions.js`). The backend enforces this on every route; the frontend only uses it to hide/show UI.
- No public signup — the first account is created with a seed script; all further accounts are created by an admin/founder from the Team page.
- Dashboard (role-aware: founders/admins see a company overview, everyone else sees their own projects/tasks)
- Projects (CRUD, status, priority, members, progress)
- Tasks (CRUD, assignment, comments, list view + drag-and-drop Kanban)
- Team management (invite, role change, activate/deactivate)
- Notifications (in-app, read/unread, badge, polling)
- Activity/audit log (immutable, paginated)
- Settings (profile, change password, notification prefs UI, admin tab)

**Not yet built (flagged in the spec as later phases):** Clients module, Documents/file upload UI, Finance module, real email delivery (SMTP wiring is stubbed and logs instead of sending — see `server/src/services/email.service.js`).

---

## Running locally

### 1. Backend

```bash
cd server
cp .env.example .env      # fill in MONGO_URI and JWT_SECRET at minimum
npm install
npm run dev                # starts on http://localhost:5000
```

Create the first account (no public signup by design):

```bash
node src/scripts/seedFounder.js "Your Name" abhay@deltivex.com "SomeStrongPass1"
```

### 2. Frontend

```bash
cd client
cp .env.example .env       # VITE_API_URL=http://localhost:5000/api/v1 for local dev
npm install
npm run dev                 # starts on http://localhost:5173
```

Log in with the founder account you just seeded.

---

## Deploying to workspace.deltivex.com / api.deltivex.com

This wasn't done as part of this build (it needs your own hosting + database credentials), but the path is:

1. **Database:** create a MongoDB Atlas cluster, get the connection string → `MONGO_URI`.
2. **Backend hosting:** deploy `server/` to Render, Railway, Fly.io, or a VPS. Set env vars from `.env.example`, especially:
   - `CLIENT_URL=https://workspace.deltivex.com` (required for CORS)
   - `NODE_ENV=production` (enables secure cookies)
   - `JWT_SECRET` — generate a long random value
   - Point `api.deltivex.com` at this service via a CNAME/A record.
3. **Frontend hosting:** deploy `client/` to Vercel/Netlify/Cloudflare Pages. Set `VITE_API_URL=https://api.deltivex.com/api/v1`. Point `workspace.deltivex.com` at it.
4. **File storage:** create a Cloudinary account (or swap for S3) and fill in the `CLOUDINARY_*` env vars once you build out the Documents module.
5. **Transactional email:** point `EMAIL_HOST`/`EMAIL_USER`/`EMAIL_PASSWORD` at your real mailbox provider's SMTP relay (Zoho/Google Workspace/M365) so password-reset emails actually send. Until then, reset links are logged to the server console instead.
6. Run the seed script once against production to create the first founder account, since there's no public registration page.

---

## Architecture notes

- **Adding a new role or permission** — edit only `server/src/utils/permissions.js` (and its frontend mirror at `client/src/utils/permissions.js` for UI visibility). Nothing else needs to change; no scattered `if (user.role === ...)` checks exist in the codebase by design.
- **Security boundary is the backend.** Every protected route re-verifies the session and permission set server-side, regardless of what the frontend renders. See `server/src/middleware/auth.middleware.js` and `role.middleware.js`.
- **Scaling users:** the schema and permission system already support going from 4 founders to 100+ mixed-role users without restructuring — new roles/permissions are additive config, not code rewrites.
