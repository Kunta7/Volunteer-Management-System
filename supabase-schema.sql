-- =========================================================================
-- WORLD VISION VOLUNTEER CONNECT
-- COMPLETE SUPABASE PRODUCTION DATABASE SCHEMA (ENHANCED & PRODUCTION-READY)
-- =========================================================================
-- This file contains the complete PostgreSQL definitions for tables, triggers,
-- constraints, Row-Level Security (RLS) policies, and seeding instructions.
-- Paste this script directly into your Supabase SQL Editor.

-- Enable standard UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. DROP EXISTING CONSTRAINTS AND TABLES (For a clean start)
-- ==========================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.set_current_timestamp_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.is_ngo_manager() CASCADE;

DROP TABLE IF EXISTS public.activity_logs CASCADE;
DROP TABLE IF EXISTS public.message_threads CASCADE;
DROP TABLE IF EXISTS public.applications CASCADE;
DROP TABLE IF EXISTS public.opportunities CASCADE;
DROP TABLE IF EXISTS public.users CASCADE; -- Drop first because of foreign keys
DROP TABLE IF EXISTS public.volunteer CASCADE;

-- ==========================================
-- 2. CREATE TABLES
-- ==========================================

-- A. Volunteer Table
CREATE TABLE public.volunteer (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    description TEXT,
    mission TEXT,
    email TEXT,
    phone TEXT,
    location TEXT DEFAULT 'Kigali, Rwanda',
    website TEXT,
    socials JSONB DEFAULT '{}'::jsonb,
    verified BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- B. Users Table (Maps 1-to-1 with Supabase Auth users)
CREATE TABLE public.users (
    uid UUID PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    role TEXT CHECK (role IN ('volunteer', 'ngo_manager', 'admin')) DEFAULT 'volunteer',
    ngo_id TEXT REFERENCES public.volunteer(id) ON DELETE SET NULL, -- Establishes NGO-Manager hierarchy
    name TEXT NOT NULL,
    phone TEXT,
    location TEXT DEFAULT 'Kigali, Rwanda',
    skills TEXT[] DEFAULT '{}',
    interests TEXT[] DEFAULT '{}',
    experience TEXT,
    availability TEXT DEFAULT 'Weekends & weekday evenings',
    languages TEXT[] DEFAULT '{"English", "Kinyarwanda"}',
    level TEXT DEFAULT 'New Contributor',
    "impactPoints" INTEGER DEFAULT 0 CHECK ("impactPoints" >= 0),
    "projectsCompleted" INTEGER DEFAULT 0 CHECK ("projectsCompleted" >= 0),
    "certificatesCount" INTEGER DEFAULT 0 CHECK ("certificatesCount" >= 0),
    status TEXT CHECK (status IN ('Active', 'Suspended', 'Pending')) DEFAULT 'Active',
    photo TEXT,
    documents JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- C. Opportunities Table
CREATE TABLE public.opportunities (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title TEXT NOT NULL,
    "ngoId" TEXT REFERENCES public.volunteer(id) ON DELETE CASCADE NOT NULL,
    "ngoName" TEXT,
    category TEXT,
    description TEXT,
    requirements TEXT[] DEFAULT '{}',
    "skillsNeeded" TEXT[] DEFAULT '{}',
    location TEXT DEFAULT 'Kigali, Rwanda',
    "opportunityType" TEXT CHECK ("opportunityType" IN ('Full-time', 'Part-time', 'Weekend', 'Flexible')) DEFAULT 'Flexible',
    positions INTEGER DEFAULT 1 CHECK (positions >= 1),
    "startDate" TEXT,
    deadline TEXT,
    status TEXT CHECK (status IN ('Active', 'Draft', 'Archived', 'Closed')) DEFAULT 'Active',
    "applicantsCount" INTEGER DEFAULT 0 CHECK ("applicantsCount" >= 0),
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- D. Applications Table
CREATE TABLE public.applications (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "opportunityId" TEXT REFERENCES public.opportunities(id) ON DELETE CASCADE NOT NULL,
    "opportunityTitle" TEXT,
    "ngoId" TEXT REFERENCES public.volunteer(id) ON DELETE CASCADE NOT NULL,
    "ngoName" TEXT,
    "volunteerId" TEXT NOT NULL, -- Keep flexible string to sync with auth or frontend context IDs
    "volunteerName" TEXT,
    "volunteerEmail" TEXT,
    "volunteerSkills" TEXT[] DEFAULT '{}',
    "applyDate" TEXT,
    "lastUpdated" TEXT,
    status TEXT CHECK (status IN ('Pending', 'Under Review', 'Approved', 'Rejected')) DEFAULT 'Pending',
    timeline JSONB DEFAULT '[]'::jsonb,
    "interviewDate" TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- E. Message Threads Table
CREATE TABLE public.message_threads (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "ngoName" TEXT,
    "opportunityTitle" TEXT,
    "lastMessage" TEXT,
    timestamp TEXT,
    unread BOOLEAN DEFAULT true,
    messages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- F. Activity Logs Table
CREATE TABLE public.activity_logs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    type TEXT CHECK (type IN ('volunteer_reg', 'ngo_approved', 'opportunity_created', 'application_submitted', 'application_status')),
    message TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    "user" TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. AUTOMATIC TIMESTAMPS AND PROFILE TRIGGERS
-- ==========================================

-- Helper trigger function to update the updated_at timestamp automatically
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach updated_at triggers to tables
CREATE TRIGGER update_volunteer_updated_at BEFORE UPDATE ON public.volunteer FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON public.opportunities FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER update_message_threads_updated_at BEFORE UPDATE ON public.message_threads FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- Automatically insert a record into your public.users table when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (uid, email, name, role, status, ngo_id)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', 'New Volunteer'),
    CASE 
      WHEN new.email = 'nkurunzizayvesbertin@gmail.com' THEN 'admin'
      WHEN new.raw_user_meta_data->>'role' = 'ngo_manager' THEN 'ngo_manager'
      ELSE 'volunteer'
    END,
    'Active',
    new.raw_user_meta_data->>'ngo_id'
  )
  ON CONFLICT (uid) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- 4. PERFORMANCE TUNING (INDEXES)
-- ==========================================

-- Speed up query joins, filters, and searches
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_ngo_id ON public.users(ngo_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_verified_active ON public.volunteer(verified, active);
CREATE INDEX IF NOT EXISTS idx_opportunities_ngo_id ON public.opportunities("ngoId");
CREATE INDEX IF NOT EXISTS idx_opportunities_status_featured ON public.opportunities(status, featured);
CREATE INDEX IF NOT EXISTS idx_opportunities_category ON public.opportunities(category);
CREATE INDEX IF NOT EXISTS idx_applications_opportunity_id ON public.applications("opportunityId");
CREATE INDEX IF NOT EXISTS idx_applications_ngo_id ON public.applications("ngoId");
CREATE INDEX IF NOT EXISTS idx_applications_volunteer_id ON public.applications("volunteerId");
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_message_threads_unread ON public.message_threads(unread);
CREATE INDEX IF NOT EXISTS idx_activity_logs_type ON public.activity_logs(type);

-- ==========================================
-- 5. ROW LEVEL SECURITY (RLS) & GRANULAR POLICIES
-- ==========================================

-- Enable Row-Level Security on all public tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Security helper functions (run with security definer to avoid recursive RLS checks)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE uid = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_ngo_manager()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE uid = auth.uid() AND role = 'ngo_manager'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- 1. public.users policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.users
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = uid);

CREATE POLICY "Users or Admins can update their profile" ON public.users
    FOR UPDATE USING (auth.uid() = uid OR public.is_admin());

-- 2. public.volunteer policies
CREATE POLICY "NGOs are viewable by everyone" ON public.volunteer
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage any NGO" ON public.volunteer
    FOR ALL USING (public.is_admin());

CREATE POLICY "NGO Managers can update their linked NGO profile" ON public.volunteer
    FOR UPDATE USING (
        public.is_ngo_manager() AND id = (SELECT ngo_id FROM public.users WHERE uid = auth.uid())
    );

-- 3. public.opportunities policies
CREATE POLICY "Opportunities are viewable by everyone" ON public.opportunities
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage all opportunities" ON public.opportunities
    FOR ALL USING (public.is_admin());

CREATE POLICY "NGO Managers can manage opportunities for their linked NGO" ON public.opportunities
    FOR ALL USING (
        public.is_ngo_manager() AND "ngoId" = (SELECT ngo_id FROM public.users WHERE uid = auth.uid())
    );

-- 4. public.applications policies
CREATE POLICY "Applications viewable by owner, linked NGO managers, or admins" ON public.applications
    FOR SELECT USING (
        auth.uid()::text = "volunteerId" OR 
        public.is_admin() OR 
        (public.is_ngo_manager() AND "ngoId" = (SELECT ngo_id FROM public.users WHERE uid = auth.uid()))
    );

CREATE POLICY "Volunteers or Admins can file applications" ON public.applications
    FOR INSERT WITH CHECK (
        auth.uid()::text = "volunteerId" OR 
        public.is_admin()
    );

CREATE POLICY "Volunteers or linked NGO Managers can update applications" ON public.applications
    FOR UPDATE USING (
        auth.uid()::text = "volunteerId" OR 
        public.is_admin() OR 
        (public.is_ngo_manager() AND "ngoId" = (SELECT ngo_id FROM public.users WHERE uid = auth.uid()))
    );

CREATE POLICY "Admins or linked NGO Managers can delete applications" ON public.applications
    FOR DELETE USING (
        public.is_admin() OR 
        (public.is_ngo_manager() AND "ngoId" = (SELECT ngo_id FROM public.users WHERE uid = auth.uid()))
    );

-- 5. public.message_threads policies
CREATE POLICY "Message threads viewable by authenticated participants" ON public.message_threads
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Message threads manageable by authenticated participants" ON public.message_threads
    FOR ALL USING (auth.role() = 'authenticated');

-- 6. public.activity_logs policies
CREATE POLICY "Activity logs are viewable by everyone" ON public.activity_logs
    FOR SELECT USING (true);

CREATE POLICY "Activity logs can be inserted by authenticated users" ON public.activity_logs
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ==========================================
-- 6. ENABLE SUPABASE REALTIME PUBLICATION
-- ==========================================
alter publication supabase_realtime add table public.message_threads;
alter publication supabase_realtime add table public.applications;
alter publication supabase_realtime add table public.opportunities;

-- ==========================================
-- 7. SEED INITIAL WORLD VISION NGOS & DEMO OPPORTUNITIES
-- ==========================================

-- Seed an active Coordinating NGO partner
INSERT INTO public.volunteer (id, name, description, mission, email, phone, location, website, verified, active)
VALUES (
    'ngo-worldvision-rwanda',
    'World Vision Rwanda',
    'World Vision is a global Christian humanitarian organization dedicated to working with children, families, and their communities to reach their full potential by tackling the causes of poverty and injustice.',
    'To follow our Lord and Savior Jesus Christ in working with the poor and oppressed to promote human transformation, seek justice, and bear witness to the good news of the Kingdom of God.',
    'info_rwanda@worldvision.org',
    '+250 788 123 000',
    'Kigali, Rwanda',
    'https://www.wvi.org/rwanda',
    true,
    true
) ON CONFLICT (id) DO NOTHING;

-- Seed a high-impact Opportunity
INSERT INTO public.opportunities (
    id, title, "ngoId", "ngoName", category, description, requirements, "skillsNeeded", location, "opportunityType", positions, "startDate", deadline, status, "applicantsCount", featured
) VALUES (
    'opp-kigali-mentorship',
    'Youth Literacy & Tech Mentor',
    'ngo-worldvision-rwanda',
    'World Vision Rwanda',
    'Education & Mentorship',
    'Support World Vision''s local community learning center in Kigali by mentoring young children in basic literacy, storytelling, and digital computer navigation.',
    '{"Must be 18 or older", "Basic computer literacy", "Friendly and positive attitude", "Available on Saturdays"}',
    '{"Teaching", "Communication", "Basic IT Skills"}',
    'Kigali learning center',
    'Weekend',
    5,
    'July 15, 2026',
    'August 30, 2026',
    'Active',
    12,
    true
) ON CONFLICT (id) DO NOTHING;
