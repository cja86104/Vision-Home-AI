-- =============================================================================
-- VISION HOME AI - INITIAL SCHEMA
-- =============================================================================
-- Run AFTER 000_nuke_database.sql
-- Uses IF NOT EXISTS / CREATE OR REPLACE for safety
-- =============================================================================

-- =============================================================================
-- EXTENSIONS
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- CUSTOM TYPES (ENUMS)
-- =============================================================================
DO $$ BEGIN
  CREATE TYPE subscription_tier AS ENUM ('free', 'pro', 'business', 'enterprise');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'past_due', 'trialing');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE project_status AS ENUM ('draft', 'active', 'archived', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE transformation_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE billing_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================================================
-- PROFILES TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'US',
  
  -- Subscription
  subscription_tier subscription_tier DEFAULT 'free',
  subscription_status subscription_status DEFAULT 'active',
  subscription_period_start TIMESTAMPTZ,
  subscription_period_end TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  
  -- Stripe
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  
  -- Usage limits
  daily_transforms_used INTEGER DEFAULT 0,
  daily_transform_limit INTEGER DEFAULT 5,
  daily_reset_at TIMESTAMPTZ DEFAULT NOW(),
  total_transforms INTEGER DEFAULT 0,
  total_projects_count INTEGER DEFAULT 0,
  
  -- Notifications
  email_transform_updates BOOLEAN DEFAULT true,
  email_tips BOOLEAN DEFAULT true,
  email_marketing BOOLEAN DEFAULT false,
  
  -- Settings
  preferences JSONB DEFAULT '{}',
  onboarding_completed BOOLEAN DEFAULT false,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_stripe_customer_id ON public.profiles(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_tier ON public.profiles(subscription_tier);

-- =============================================================================
-- PROJECTS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status project_status DEFAULT 'active',
  
  -- Property info
  property_address TEXT,
  property_city TEXT,
  property_state TEXT,
  property_zip TEXT,
  property_type TEXT,
  property_year_built INTEGER,
  property_sqft INTEGER,
  
  -- Images
  original_image_url TEXT NOT NULL,
  original_image_path TEXT,
  original_image_metadata JSONB DEFAULT '{}',
  thumbnail_url TEXT,
  
  -- Settings & metadata
  settings JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- =============================================================================
-- STYLE PRESETS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.style_presets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT,
  preview_image_url TEXT,
  prompt_template TEXT,
  negative_prompt TEXT,
  settings JSONB DEFAULT '{}',
  applicable_types TEXT[] DEFAULT '{}',
  required_tier TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_style_presets_slug ON public.style_presets(slug);
CREATE INDEX IF NOT EXISTS idx_style_presets_category ON public.style_presets(category);
CREATE INDEX IF NOT EXISTS idx_style_presets_is_active ON public.style_presets(is_active);

-- =============================================================================
-- TRANSFORMATIONS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.transformations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  style_preset_id UUID REFERENCES public.style_presets(id) ON DELETE SET NULL,
  
  name TEXT,
  transformation_type TEXT NOT NULL,
  status transformation_status DEFAULT 'pending',
  
  -- Prompts
  prompt TEXT,
  custom_prompt TEXT,
  negative_prompt TEXT,
  
  -- Generation params
  strength NUMERIC(3,2) DEFAULT 0.65,
  guidance_scale NUMERIC(4,2),
  seed INTEGER,
  model_id TEXT,
  model_version TEXT,
  
  -- Images
  input_image_url TEXT NOT NULL,
  output_image_url TEXT,
  output_image_path TEXT,
  
  -- Processing
  replicate_prediction_id TEXT,
  processing_started_at TIMESTAMPTZ,
  processing_completed_at TIMESTAMPTZ,
  processing_duration_ms INTEGER,
  error_message TEXT,
  
  -- Layering
  layer_order INTEGER DEFAULT 0,
  parent_transformation_id UUID REFERENCES public.transformations(id) ON DELETE SET NULL,
  
  -- Cost & metadata
  changes_applied JSONB DEFAULT '{}',
  estimated_cost NUMERIC(10,2),
  from_cache BOOLEAN DEFAULT false,
  season TEXT,
  time_of_day TEXT,
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transformations_user_id ON public.transformations(user_id);
CREATE INDEX IF NOT EXISTS idx_transformations_project_id ON public.transformations(project_id);
CREATE INDEX IF NOT EXISTS idx_transformations_status ON public.transformations(status);
CREATE INDEX IF NOT EXISTS idx_transformations_type ON public.transformations(transformation_type);
CREATE INDEX IF NOT EXISTS idx_transformations_created_at ON public.transformations(created_at DESC);

-- =============================================================================
-- TRANSFORMATION CACHE TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.transformation_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cache_key TEXT UNIQUE NOT NULL,
  output_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transformation_cache_key ON public.transformation_cache(cache_key);

-- =============================================================================
-- BILLING HISTORY TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.billing_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_invoice_id TEXT,
  stripe_payment_intent_id TEXT,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'usd',
  status billing_status DEFAULT 'pending',
  description TEXT,
  invoice_url TEXT,
  receipt_url TEXT,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_billing_history_user_id ON public.billing_history(user_id);
CREATE INDEX IF NOT EXISTS idx_billing_history_stripe_invoice_id ON public.billing_history(stripe_invoice_id);
CREATE INDEX IF NOT EXISTS idx_billing_history_created_at ON public.billing_history(created_at DESC);

-- =============================================================================
-- COST ESTIMATES TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.cost_estimates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  transformation_id UUID REFERENCES public.transformations(id) ON DELETE SET NULL,
  
  name TEXT,
  transformation_type TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL,
  region TEXT NOT NULL,
  
  -- Cost breakdown
  material_cost_low NUMERIC(10,2),
  material_cost_mid NUMERIC(10,2),
  material_cost_high NUMERIC(10,2),
  labor_cost_low NUMERIC(10,2),
  labor_cost_mid NUMERIC(10,2),
  labor_cost_high NUMERIC(10,2),
  total_cost_low NUMERIC(10,2),
  total_cost_mid NUMERIC(10,2),
  total_cost_high NUMERIC(10,2),
  
  -- ROI
  estimated_roi NUMERIC(5,2),
  estimated_value_add NUMERIC(10,2),
  
  -- Details
  line_items JSONB DEFAULT '[]',
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cost_estimates_user_id ON public.cost_estimates(user_id);
CREATE INDEX IF NOT EXISTS idx_cost_estimates_project_id ON public.cost_estimates(project_id);

-- =============================================================================
-- FUNCTIONS
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- TRIGGERS (drop first, then create)
-- =============================================================================
DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_updated_at_projects ON public.projects;
CREATE TRIGGER set_updated_at_projects
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_updated_at_style_presets ON public.style_presets;
CREATE TRIGGER set_updated_at_style_presets
  BEFORE UPDATE ON public.style_presets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_updated_at_transformations ON public.transformations;
CREATE TRIGGER set_updated_at_transformations
  BEFORE UPDATE ON public.transformations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.style_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformation_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_estimates ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Projects
DROP POLICY IF EXISTS "Users can view own projects" ON public.projects;
CREATE POLICY "Users can view own projects" ON public.projects FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own projects" ON public.projects;
CREATE POLICY "Users can create own projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own projects" ON public.projects;
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own projects" ON public.projects;
CREATE POLICY "Users can delete own projects" ON public.projects FOR DELETE USING (auth.uid() = user_id);

-- Style presets
DROP POLICY IF EXISTS "Anyone can view active style presets" ON public.style_presets;
CREATE POLICY "Anyone can view active style presets" ON public.style_presets FOR SELECT USING (is_active = true);

-- Transformations
DROP POLICY IF EXISTS "Users can view own transformations" ON public.transformations;
CREATE POLICY "Users can view own transformations" ON public.transformations FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own transformations" ON public.transformations;
CREATE POLICY "Users can create own transformations" ON public.transformations FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own transformations" ON public.transformations;
CREATE POLICY "Users can update own transformations" ON public.transformations FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own transformations" ON public.transformations;
CREATE POLICY "Users can delete own transformations" ON public.transformations FOR DELETE USING (auth.uid() = user_id);

-- Transformation cache
DROP POLICY IF EXISTS "Anyone can read transformation cache" ON public.transformation_cache;
CREATE POLICY "Anyone can read transformation cache" ON public.transformation_cache FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create cache entries" ON public.transformation_cache;
CREATE POLICY "Authenticated users can create cache entries" ON public.transformation_cache FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Billing history
DROP POLICY IF EXISTS "Users can view own billing history" ON public.billing_history;
CREATE POLICY "Users can view own billing history" ON public.billing_history FOR SELECT USING (auth.uid() = user_id);

-- Cost estimates
DROP POLICY IF EXISTS "Users can view own cost estimates" ON public.cost_estimates;
CREATE POLICY "Users can view own cost estimates" ON public.cost_estimates FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own cost estimates" ON public.cost_estimates;
CREATE POLICY "Users can create own cost estimates" ON public.cost_estimates FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cost estimates" ON public.cost_estimates;
CREATE POLICY "Users can delete own cost estimates" ON public.cost_estimates FOR DELETE USING (auth.uid() = user_id);

-- =============================================================================
-- STORAGE BUCKETS
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('project-images', 'project-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('transformations', 'transformations', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- STORAGE POLICIES (drop first, then create)
-- =============================================================================

-- Project images
DROP POLICY IF EXISTS "Users can upload project images" ON storage.objects;
CREATE POLICY "Users can upload project images" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'project-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;
CREATE POLICY "Anyone can view project images" ON storage.objects FOR SELECT
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Users can delete own project images" ON storage.objects;
CREATE POLICY "Users can delete own project images" ON storage.objects FOR DELETE
  USING (bucket_id = 'project-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Transformations
DROP POLICY IF EXISTS "Users can upload transformation images" ON storage.objects;
CREATE POLICY "Users can upload transformation images" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'transformations' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can view transformation images" ON storage.objects;
CREATE POLICY "Anyone can view transformation images" ON storage.objects FOR SELECT
  USING (bucket_id = 'transformations');

DROP POLICY IF EXISTS "Users can delete own transformation images" ON storage.objects;
CREATE POLICY "Users can delete own transformation images" ON storage.objects FOR DELETE
  USING (bucket_id = 'transformations' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Avatars
DROP POLICY IF EXISTS "Users can upload avatars" ON storage.objects;
CREATE POLICY "Users can upload avatars" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar" ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- =============================================================================
-- SEED DATA
-- =============================================================================
INSERT INTO public.style_presets (name, slug, description, category, applicable_types, is_active, sort_order) VALUES
  ('Modern Minimalist', 'modern-minimalist', 'Clean lines, neutral colors, minimalist design', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 1),
  ('Classic Traditional', 'classic-traditional', 'Timeless elegance with traditional elements', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 2),
  ('Farmhouse Charm', 'farmhouse-charm', 'Rustic warmth with modern farmhouse style', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 3),
  ('Contemporary Bold', 'contemporary-bold', 'Striking modern design with bold accents', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 4),
  ('Coastal Retreat', 'coastal-retreat', 'Beach-inspired colors and relaxed vibes', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 5),
  ('Mediterranean Villa', 'mediterranean-villa', 'Warm tones with Mediterranean influence', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 6),
  ('Craftsman Heritage', 'craftsman-heritage', 'Arts and Crafts style with natural materials', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 7),
  ('Urban Industrial', 'urban-industrial', 'Modern industrial aesthetic with clean edges', 'exterior', ARRAY['siding', 'roof', 'landscape'], true, 8)
ON CONFLICT (slug) DO NOTHING;

-- =============================================================================
-- DONE
-- =============================================================================
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ SCHEMA CREATED SUCCESSFULLY';
  RAISE NOTICE '';
  RAISE NOTICE 'Next: Generate TypeScript types:';
  RAISE NOTICE 'npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/database.ts';
END $$;
