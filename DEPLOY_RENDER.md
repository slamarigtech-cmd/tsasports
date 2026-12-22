# Deploying TSA Sports Campaign Council Registration to Render.com

This guide walks you through deploying the app with a **Live PostgreSQL Database** and **Automated Email Notifications** on [Render.com](https://render.com).

## Step 1: Push Your Project to GitHub
1. Create a new repository on GitHub (e.g. `tsa-sports-registration`).
2. In your project folder (`e:\muhammad`), run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: TSA registration website with live DB and email"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/tsa-sports-registration.git
   git push -u origin main
   ```

## Step 2: Deploy Automatically with Render Blueprint (`render.yaml`)
1. Sign in to [Render.com](https://dashboard.render.com).
2. Click **New +** → **Blueprint**.
3. Connect your GitHub account and select the `tsa-sports-registration` repository.
4. Render detects `render.yaml` and automatically provisions:
   - A **Web Service** (`tsa-sports-registration`) running Node.js.
   - A **PostgreSQL Database** (`tsa-sports-db`) connected via `DATABASE_URL`.
5. Click **Apply** and wait for the build to finish.

## Step 3: Set Your Email & Admin Environment Variables
In your Render Web Service → **Environment**, add these secret values:

| Variable | Example Value | Notes |
| --- | --- | --- |
| `ADMIN_USERNAME` | `admin` | Admin dashboard login username |
| `ADMIN_PASSWORD` | `StrongPass!2026` | Change from default `admin123` |
| `SMTP_HOST` | `smtp.gmail.com` | Gmail, Brevo, SendGrid, or Resend SMTP |
| `SMTP_PORT` | `587` | Standard TLS port |
| `SMTP_SECURE` | `false` | Use `true` for port `465` |
| `SMTP_USER` | `your-email@gmail.com` | Your SMTP email address |
| `SMTP_PASS` | `xxxx xxxx xxxx xxxx` | Gmail **App Password** (not normal password) |
| `FROM_EMAIL` | `TSA Council <your-email@gmail.com>` | Sender display name |
| `APP_URL` | `https://tsa-sports-registration.onrender.com` | Your live Render URL |

Click **Save Changes** — Render will restart automatically.

## Step 4: Verify Everything Is Live
Open these URLs in your browser:
- Main app: `https://<your-app>.onrender.com`
- Health check: `https://<your-app>.onrender.com/api/health` (confirms `"database": "postgresql"` and `"emailConfigured": true`)
- Member verification API: `https://<your-app>.onrender.com/api/verify/TSA-2026-0001`

## Local Development (Without PostgreSQL)
```bash
npm install
npm start
```
When `DATABASE_URL` is not set, `server.js` automatically uses a local JSON database at `data/db.json`.

## New Recommended Features Included in `server.js`
1. **Live PostgreSQL Database** with automatic table creation (`members`, `settings`, `audit_logs`).
2. **Automated Email Notifications** on new registration and when Admin approves/rejects a member.
3. **Duplicate Prevention** (blocks duplicate Phone No or PVC No registrations).
4. **Broadcast / Announcement Email** (`POST /api/admin/broadcast`) to email all or selected members.
5. **Public QR Verification Endpoint** (`GET /api/verify/:formNo`).
6. **Admin Audit Log** (`GET /api/admin/audit`) tracking registrations, status changes, deletions, and broadcasts.
7. **Render Health Check** (`GET /api/health`) for zero-downtime monitoring.
