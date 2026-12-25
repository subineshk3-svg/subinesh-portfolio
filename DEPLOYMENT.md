# Deployment & Security Guide (Supabase + Vercel)

## 1. Supabase Setup
1. Create a new project at https://supabase.com.
2. Open **SQL Editor** and run the full script in `supabase/migrations/001_initial_schema.sql`.
   - This creates: `admin_users`, `profiles`, `projects`, `skills`, `education`, `journey`, `interests`, `site_settings`, `contact_messages`.
   - Enables Row Level Security (RLS) on every table.
   - Creates `profile-assets` (5 MB max) and `project-assets` (10 MB max) public-read storage buckets with admin-only write/update/delete policies and strict image MIME filters (`jpeg`, `jpg`, `png`, `webp`).
3. In **Authentication -> Users**, create your single administrator account (email + strong password).
4. Recommended: in **Authentication -> Providers -> Email**, disable public sign-ups so strangers cannot even register unused accounts.
5. Copy your admin user's **User UID** and execute in SQL Editor:
   ```sql
   INSERT INTO public.admin_users (user_id)
   VALUES ('YOUR-ADMIN-USER-UUID');
   ```
6. Copy **Project URL** and **anon public key** from **Settings -> API**. Never expose the `service_role` key in frontend code or `NEXT_PUBLIC_*` variables.

## 2. Vercel Deployment
1. Push this repository to GitHub (confirm `.env.local` is ignored by `.gitignore`).
2. Import the repository in **Vercel**.
3. Configure Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production domain, e.g. `https://subinesh.vercel.app`)
   - `NEXT_PUBLIC_HERO_GLB_URL` (optional)
4. Deploy. Next.js builds automatically with `npm run build`.
5. In Supabase **Authentication -> URL Configuration**, set your production URL under **Site URL** and **Redirect URLs**.

## 3. End-to-End Verification Checklist
### Project Lifecycle
1. Log in at `/admin/login`.
2. Go to `/admin/projects/new`.
3. Add title, description, problem/solution, technologies, GitHub URL, upload a cover image and multiple screenshots.
4. Keep **Published** unchecked and save as draft.
5. Confirm it does **not** appear on `/`, `/projects`, or `/projects/[slug]`.
6. Edit the project, toggle **Published** on, save.
7. Confirm it appears publicly and `/projects/[slug]` renders all media and details.
8. Unpublish and verify `/projects/[slug]` returns `404`.
9. Delete via `/admin/projects` confirmation dialog and verify record + unreferenced storage files are removed.

### Security Checks
1. Open `/admin`, `/admin/projects`, and `/admin/settings` in an incognito window — confirm redirect to `/admin/login`.
2. Call `POST /api/admin/projects` without cookies — confirm `401`.
3. Attempt to update/delete `public.projects` via the anon key in browser DevTools — confirm PostgreSQL RLS denies access.
4. Attempt uploading to `project-assets` without an admin session — confirm storage policy rejects the upload.
