# SUBINESH K. — ENGINEERING THE FUTURE

A cinematic, scroll-driven 3D developer portfolio and dynamic private admin dashboard built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber / Drei**, **GSAP / ScrollTrigger**, **Framer Motion**, and **Supabase** (PostgreSQL + Auth + Storage).

## Key Features

### Public Portfolio (`/`, `/projects`, `/projects/[slug]`, `/contact`)
- **Cinematic 3D Hero**: Interactive WebGL environment with floating particles, counter-rotating gyroscopic core, scroll-driven camera rig, optional custom **Tripo 3D `.glb`** model slot, and Subinesh K.'s unmodified uploaded portrait.
- **Floating `SK` Navigation**: Transparent-to-glass transition, active section indicator, smooth scrolling, and responsive mobile drawer.
- **About — Beyond the Code**: Scroll-revealed storytelling with personal philosophy.
- **Interactive 3D Skills Universe**: Orbital 3D node lattice organized across Software Development, AI & Data Science, Hardware & Electronics, and Emerging Technologies (no invented proficiency percentages).
- **Dynamic Project Showcase**: Loaded directly from Supabase with Featured / Latest / All views, category filters, 3D tilt hover cards, and an elegant empty state when no projects are published.
- **Project Detail Pages (`/projects/[slug]`)**: Hero cover, problem statement, proposed solution, detailed writeup, technologies, video embed/player, screenshot gallery with lightbox, and related projects. Unpublished or deleted projects return `404`.
- **Education Timeline**: Animated connecting timeline highlighting BE Electronics and Communication Engineering and BS Data Science and Applications (IIT Madras).
- **Technology Interests Lab**: Interactive 3D double-helix/wafer scene paired with the 8 focus domains.
- **Journey & Vision**: Database-backed milestones editable from `/admin/journey`.
- **Contact Section**: Working validated contact form backed by Supabase (`contact_messages`), copy-to-clipboard phone (`+91 7708210548`), and conditional email/social links.
- **Accessibility & Performance**: Respects `prefers-reduced-motion`, includes WebGL ErrorBoundary fallbacks, lazy-loads 3D canvases (`ssr: false`), and optimizes uploaded images to WebP.

### Private Admin Dashboard (`/admin`)
- Protected server-side by **Supabase Auth** + `public.admin_users` membership + **PostgreSQL Row Level Security (RLS)**.
- **Overview (`/admin`)**: Project counts, drafts, featured, in-progress, timeline milestones, recent updates, and contact form inquiries.
- **Projects CRUD (`/admin/projects`, `/new`, `/[id]/edit`)**: Search, category/status filter, sorting, pagination, quick publish/feature toggles, full 17-field project editor, WebP image compression, cover & multi-screenshot uploads, and delete confirmation with automatic storage cleanup.
- **Media Library (`/admin/media`)**: Preview, upload, copy URL, see which project references an image, and delete assets from `project-assets` or `profile-assets`.
- **Full Content Management**: Dedicated managers for **Profile**, **Skills**, **Education**, **Journey**, **Interests**, and **Website Settings** (including theme accent colors, hero `.glb` model URL, and section visibility toggles).

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure Supabase keys:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
   ```
3. Run the database migration inside **Supabase Dashboard -> SQL Editor**:
   - Paste and execute [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql)
4. Create your administrator user in **Supabase -> Authentication -> Users**, copy the user UUID, and run:
   ```sql
   INSERT INTO public.admin_users (user_id) VALUES ('YOUR-USER-UUID-HERE');
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   - Public portfolio: `http://localhost:3000`
   - Admin console: `http://localhost:3000/admin/login`

## Centralized Config & Portrait
- Personal identity defaults live in [`src/config/site.config.ts`](./src/config/site.config.ts).
- Your uploaded portrait is stored unmodified at [`public/images/subinesh-portrait.jpg`](./public/images/subinesh-portrait.jpg) and can also be updated anytime from `/admin/profile`.
- No invented emails, social links, grades, achievements, dates, or fake projects exist in the codebase.

## Using a Custom Tripo 3D Hero Model (Optional)
Once you export a `.glb` model from Tripo 3D:
1. Place it at `public/models/hero-core.glb`.
2. Set `NEXT_PUBLIC_HERO_GLB_URL=/models/hero-core.glb` in `.env.local` — OR update **Optional Hero .GLB Model URL** inside `/admin/settings`.
3. The hero automatically loads it inside a safe Suspense + ErrorBoundary wrapper, falling back to the procedural gyroscope core if absent.

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for Vercel deployment and security testing checklists.
