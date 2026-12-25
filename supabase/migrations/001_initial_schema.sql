-- ============================================================================
-- SUBINESH K. — ENGINEERING THE FUTURE
-- Complete Supabase PostgreSQL Schema, RLS Security & Storage Migration
-- ============================================================================
-- Run this SQL inside the Supabase Dashboard -> SQL Editor.
-- After creating your admin user in Authentication -> Users, add their UUID to
-- public.admin_users:
--   INSERT INTO public.admin_users (user_id) VALUES ('YOUR-USER-UUID-HERE');
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. AUTHORIZED ADMINISTRATORS TABLE & HELPER FUNCTION
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Only an admin can see their own admin record (or other admin rows)
DROP POLICY IF EXISTS "Admins can read admin_users" ON public.admin_users;
CREATE POLICY "Admins can read admin_users"
  ON public.admin_users
  FOR SELECT
  USING (auth.uid() = user_id);

-- Security-definer helper used across all RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- Trigger helper to automatically maintain updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. PROFILES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  headline TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  profile_image TEXT NOT NULL DEFAULT '/images/subinesh-portrait.jpg',
  github_url TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  other_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read profiles" ON public.profiles;
CREATE POLICY "Public can read profiles"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;
CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;
CREATE POLICY "Admins can update profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;
CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. PROJECTS TABLE (NEVER SEEDED WITH FAKE PROJECTS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL DEFAULT '',
  problem_statement TEXT NOT NULL DEFAULT '',
  solution TEXT NOT NULL DEFAULT '',
  technologies TEXT[] NOT NULL DEFAULT '{}'::text[],
  category TEXT NOT NULL DEFAULT 'Other',
  cover_image TEXT NOT NULL DEFAULT '',
  screenshots TEXT[] NOT NULL DEFAULT '{}'::text[],
  github_url TEXT NOT NULL DEFAULT '',
  demo_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'In Progress',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects (is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects (category);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects (slug);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY read published projects
DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
CREATE POLICY "Public can read published projects"
  ON public.projects FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
CREATE POLICY "Admins can insert projects"
  ON public.projects FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
CREATE POLICY "Admins can update projects"
  ON public.projects FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
CREATE POLICY "Admins can delete projects"
  ON public.projects FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. SKILLS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_skills_order ON public.skills (display_order ASC, name ASC);

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read visible skills" ON public.skills;
CREATE POLICY "Public can read visible skills"
  ON public.skills FOR SELECT
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert skills" ON public.skills;
CREATE POLICY "Admins can insert skills"
  ON public.skills FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update skills" ON public.skills;
CREATE POLICY "Admins can update skills"
  ON public.skills FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete skills" ON public.skills;
CREATE POLICY "Admins can delete skills"
  ON public.skills FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. EDUCATION TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  qualification TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read education" ON public.education;
CREATE POLICY "Public can read education"
  ON public.education FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage education" ON public.education;
CREATE POLICY "Admins can insert education"
  ON public.education FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update education" ON public.education;
CREATE POLICY "Admins can update education"
  ON public.education FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete education" ON public.education;
CREATE POLICY "Admins can delete education"
  ON public.education FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. JOURNEY MILESTONES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journey (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.journey ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read journey" ON public.journey;
CREATE POLICY "Public can read journey"
  ON public.journey FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert journey" ON public.journey;
CREATE POLICY "Admins can insert journey"
  ON public.journey FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update journey" ON public.journey;
CREATE POLICY "Admins can update journey"
  ON public.journey FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete journey" ON public.journey;
CREATE POLICY "Admins can delete journey"
  ON public.journey FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. INTERESTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  is_visible BOOLEAN NOT NULL DEFAULT true
);

ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read visible interests" ON public.interests;
CREATE POLICY "Public can read visible interests"
  ON public.interests FOR SELECT
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert interests" ON public.interests;
CREATE POLICY "Admins can insert interests"
  ON public.interests FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update interests" ON public.interests;
CREATE POLICY "Admins can update interests"
  ON public.interests FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete interests" ON public.interests;
CREATE POLICY "Admins can delete interests"
  ON public.interests FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. SITE SETTINGS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read site_settings" ON public.site_settings;
CREATE POLICY "Public can read site_settings"
  ON public.site_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert site_settings" ON public.site_settings;
CREATE POLICY "Admins can insert site_settings"
  ON public.site_settings FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update site_settings" ON public.site_settings;
CREATE POLICY "Admins can update site_settings"
  ON public.site_settings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete site_settings" ON public.site_settings;
CREATE POLICY "Admins can delete site_settings"
  ON public.site_settings FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. CONTACT MESSAGES TABLE (Public insert, Admin-only read/delete)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 160),
  subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 2 AND 160),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit contact message" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact message"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read contact messages" ON public.contact_messages;
CREATE POLICY "Admins can read contact messages"
  ON public.contact_messages FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. STORAGE BUCKETS & POLICIES (profile-assets, project-assets)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-assets',
    'profile-assets',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  ),
  (
    'project-assets',
    'project-assets',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published image assets
DROP POLICY IF EXISTS "Public can view profile and project assets" ON storage.objects;
CREATE POLICY "Public can view profile and project assets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('profile-assets', 'project-assets'));

-- Admin-only upload / update / delete
DROP POLICY IF EXISTS "Admins can upload portfolio assets" ON storage.objects;
CREATE POLICY "Admins can upload portfolio assets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('profile-assets', 'project-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update portfolio assets" ON storage.objects;
CREATE POLICY "Admins can update portfolio assets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('profile-assets', 'project-assets')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('profile-assets', 'project-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete portfolio assets" ON storage.objects;
CREATE POLICY "Admins can delete portfolio assets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('profile-assets', 'project-assets')
    AND public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 11. OPTIONAL INITIAL REAL SEED DATA (NO FAKE PROJECTS, NO INVENTED INFO)
-- ----------------------------------------------------------------------------
INSERT INTO public.profiles (name, headline, bio, phone, email, profile_image, github_url, linkedin_url, instagram_url)
SELECT
  'Subinesh K.',
  'ENGINEERING THE FUTURE.',
  'I am Subinesh K, pursuing BE in Electronics and Communication Engineering alongside the BS in Data Science and Applications at IIT Madras. My interests span software development, machine learning, embedded electronics, IoT, robotics and bioinformatics.',
  '+91 7708210548',
  '',
  '/images/subinesh-portrait.jpg',
  '',
  '',
  ''
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

INSERT INTO public.education (institution, qualification, description, start_date, end_date, display_order)
SELECT * FROM (VALUES
  ('BE Degree Program', 'BE Electronics and Communication Engineering', 'Pursuing foundational and applied engineering across electronics, communication systems, embedded hardware, signal processing, and digital design.', '', '', 1),
  ('Indian Institute of Technology Madras (IIT Madras)', 'BS Data Science and Applications', 'Developing strong foundations in programming, mathematics, data science, machine learning, and intelligent software systems.', '', '', 2)
) AS v(institution, qualification, description, start_date, end_date, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.education);

INSERT INTO public.skills (name, category, description, display_order, is_visible)
SELECT * FROM (VALUES
  ('Full Stack Development', 'Software Development', 'End-to-end web application architecture connecting interfaces, APIs, and persistent data layers.', 1, true),
  ('MERN Stack', 'Software Development', 'Building interactive web systems with MongoDB, Express, React, and Node.js.', 2, true),
  ('React', 'Software Development', 'Component-driven UI engineering with modern hooks, state management, and smooth interactions.', 3, true),
  ('JavaScript', 'Software Development', 'Core language powering dynamic frontends, async APIs, and full-stack tooling.', 4, true),
  ('HTML', 'Software Development', 'Semantic, accessible markup structured for modern web applications.', 5, true),
  ('CSS', 'Software Development', 'Responsive layouts, visual hierarchy, animations, and precision dark-mode styling.', 6, true),
  ('Backend Development', 'Software Development', 'REST APIs, authentication, server validation, and scalable application logic.', 7, true),
  ('Database Management', 'Software Development', 'Relational and document schema design, querying, indexing, and access control.', 8, true),
  ('Python', 'Artificial Intelligence and Data Science', 'Primary language for data analysis, automation, machine learning, and scientific computing.', 9, true),
  ('Machine Learning', 'Artificial Intelligence and Data Science', 'Exploring supervised and unsupervised algorithms to extract patterns from real-world data.', 10, true),
  ('ML Engineering', 'Artificial Intelligence and Data Science', 'Bridging experimentation and deployable software workflows for intelligent models.', 11, true),
  ('Data Science', 'Artificial Intelligence and Data Science', 'Statistical thinking, data exploration, modeling, and insight communication.', 12, true),
  ('AI Applications', 'Artificial Intelligence and Data Science', 'Applying artificial intelligence techniques to practical software and hardware problems.', 13, true),
  ('IoT', 'Hardware and Electronics', 'Connecting sensors, microcontrollers, and cloud interfaces for real-time monitoring and control.', 14, true),
  ('Embedded Systems', 'Hardware and Electronics', 'Integrating low-level firmware with electronic hardware for reliable physical computing.', 15, true),
  ('ESP32', 'Hardware and Electronics', 'Developing connected microcontroller prototypes with Wi-Fi, Bluetooth, and sensor arrays.', 16, true),
  ('Microcontrollers', 'Hardware and Electronics', 'Interfacing peripherals, digital/analog signals, and control loops on compact compute chips.', 17, true),
  ('Electronics', 'Hardware and Electronics', 'Understanding circuits, signal behavior, and communication foundations.', 18, true),
  ('Robotics', 'Hardware and Electronics', 'Combining actuation, sensing, control logic, and software intelligence.', 19, true),
  ('Bioinformatics', 'Emerging Technologies', 'Exploring computational approaches to biological data and life science challenges.', 20, true),
  ('Computational Biology', 'Emerging Technologies', 'Applying algorithmic modeling and data analysis at the intersection of biology and computing.', 21, true),
  ('Intelligent Systems', 'Emerging Technologies', 'Designing cohesive systems where sensors, software, and AI models operate together.', 22, true)
) AS v(name, category, description, display_order, is_visible)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

INSERT INTO public.interests (title, description, category, is_visible)
SELECT * FROM (VALUES
  ('Artificial Intelligence', 'Building adaptive systems that reason over data and augment human capability.', 'Intelligence', true),
  ('Robotics', 'Bridging perception, kinematics, and autonomous software control in physical machines.', 'Systems', true),
  ('Semiconductor Technology', 'Understanding the silicon foundations that drive modern computation and edge devices.', 'Hardware', true),
  ('Embedded Systems', 'Engineering deterministic firmware and hardware co-design for constrained environments.', 'Hardware', true),
  ('Internet of Things', 'Connecting distributed physical sensors with responsive cloud and edge pipelines.', 'Connectivity', true),
  ('Bioinformatics', 'Applying computational tools and data science to decode complex biological systems.', 'Life Science', true),
  ('Intelligent Hardware', 'Embedding machine learning awareness directly into smart devices and electronics.', 'Convergence', true),
  ('Future Computing', 'Exploring emerging architectures where software, electronics, and science converge.', 'Frontier', true)
) AS v(title, description, category, is_visible)
WHERE NOT EXISTS (SELECT 1 FROM public.interests);

INSERT INTO public.journey (title, description, date, display_order)
SELECT * FROM (VALUES
  ('Academic Journey', 'Pursuing dual tracks in Electronics and Communication Engineering and the BS in Data Science and Applications at IIT Madras.', 'Ongoing', 1),
  ('Technology Exploration', 'Continuously exploring how software engineering, machine learning, and physical computing intersect.', 'Ongoing', 2),
  ('Software Development', 'Developing full-stack web experiences with modern frameworks, clean architecture, and reliable backends.', 'Ongoing', 3),
  ('Hardware Experiments', 'Prototyping with ESP32, microcontrollers, sensors, and embedded systems to bring code into the physical world.', 'Ongoing', 4),
  ('Research Interests', 'Investigating topics across artificial intelligence, robotics, semiconductor technology, and bioinformatics.', 'Ongoing', 5),
  ('Future Ambitions', 'Aiming to connect engineering disciplines to build meaningful, real-world intelligent technologies.', 'Future Vision', 6)
) AS v(title, description, date, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.journey);
