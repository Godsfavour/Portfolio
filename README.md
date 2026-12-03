# Godsfavour Innocent — Personal Portfolio & Editorial CMS

A production-ready, static-deployable personal portfolio and Supabase-backed editorial CMS for **Godsfavour Innocent** (`https://godsfavour.faiiya.com.ng`).

---

## Architecture Overview

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Motion (`motion/react`), Lucide Icons.
- **Backend & Persistence**: Official `@supabase/supabase-js` client communicating directly with Supabase PostgreSQL, Supabase Authentication, and Supabase Storage (no permanently running Node.js server required).
- **Hosting Target**: Shared **cPanel** static hosting serving the compiled `dist/` bundle with Apache `.htaccess` SPA routing.
- **Private CMS (`/admin`)**: Code-split administrative dashboard protected by Supabase Auth + `admin_users` Row Level Security (RLS), including a mandatory verification confirmation step before publishing draft catalogue entries.

---

## 1. Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, the application runs in **Local CMS Preview Mode** so you can explore the public site and test edits inside `/admin` immediately. Connecting your Supabase credentials switches automatically to live PostgreSQL, Auth, Storage, and RLS.

---

## 2. Supabase Setup & Database Migrations

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In the Supabase **SQL Editor**, run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql` — creates all 12 relational tables (`profiles`, `social_links`, `projects`, `project_gallery`, `ventures`, `skills`, `experiences`, `education`, `currently_building`, `testimonials`, `contact_messages`, `site_settings`), `admin_users`, strict RLS policies, `portfolio-public` and `portfolio-private` storage buckets, and the read-only `health_check()` RPC.
   - `supabase/migrations/002_seed_initial_catalogue.sql` — seeds your profile, verified GitHub/LinkedIn links, 5 ventures, and all 35 initial project records safely as **unpublished drafts** (`is_published = false`, `verification_status = 'needs_verification'`).
3. Create your administrator login in **Supabase Authentication → Users** (disable public signups in Auth Settings so strangers cannot self-register).
4. Grant that user administrator access by inserting their Auth User UUID into `public.admin_users`:

```sql
insert into public.admin_users (user_id, email)
values ('YOUR-AUTH-USER-UUID', 'godsfavourinnocent@gmail.com');
```

5. Copy your **Project URL** and **Publishable / Anon Key** into `.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-anon-key
VITE_SITE_URL=https://godsfavour.faiiya.com.ng
```

> **Security rule:** Never place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or cPanel credentials in `.env` or any `VITE_*` variable.

---

## 3. Production Build & Shared cPanel Deployment (`godsfavour.faiiya.com.ng`)

### Build the static bundle

```bash
npm run build
```

Vite outputs the static production site—including `public/.htaccess`, `robots.txt`, and `sitemap.xml`—into `./dist/`.

### Manual cPanel Upload

1. In cPanel, open **Domains** (or **Subdomains**) and ensure `godsfavour.faiiya.com.ng` points to its dedicated document root (for example, `public_html/godsfavour` or `godsfavour.faiiya.com.ng/`).
2. Open **File Manager** → navigate to that document root → enable **Show Hidden Files (dotfiles)** in Settings.
3. Upload the contents of `./dist/` directly into the document root (making sure `.htaccess` and `index.html` sit at the root of that folder).
4. Configure **DNS**: ensure an `A` record (or `CNAME`) for `godsfavour.faiiya.com.ng` points to your cPanel server IP.
5. Configure **SSL**: in cPanel open **SSL/TLS Status** → run **AutoSSL** for `godsfavour.faiiya.com.ng`. Once HTTPS works, uncomment the HTTPS redirect lines in `.htaccess`.

### Automated Updates via GitHub Actions (Optional)

Push this repository to `https://github.com/Godsfavour` and add these **GitHub Repository Secrets** (`Settings → Secrets and variables → Actions`):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `CPANEL_FTP_SERVER`
- `CPANEL_FTP_USERNAME`
- `CPANEL_FTP_PASSWORD`
- `CPANEL_SERVER_DIR` (e.g. `/public_html/godsfavour/`)

Every push to `main` (or manual workflow dispatch) runs `.github/workflows/deploy-cpanel.yml` to build `dist/` and sync it securely via FTPS.

---

## 4. Supabase Availability & Monitoring

- The frontend degrades gracefully during temporary Supabase outages by showing an informative retry banner while keeping static portfolio presentation intact.
- An optional workflow (`.github/workflows/supabase-healthcheck.yml`) periodically invokes the read-only `health_check()` RPC using `SUPABASE_URL` and `SUPABASE_ANON_KEY` repository secrets.
- **Important:** This workflow is a best-effort availability check and is not a guaranteed mechanism to prevent Supabase Free Plan inactivity pauses. When continuous uptime becomes business-critical, upgrade to a paid Supabase plan.
