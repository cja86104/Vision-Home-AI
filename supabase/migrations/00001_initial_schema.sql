-- ===========================================
-- VISION HOME AI - DATABASE SCHEMA
-- ===========================================
-- Version: 1.0.0
-- Description: Complete production database schema
-- ===========================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ===========================================
-- CUSTOM TYPES (ENUMS)
-- ===========================================

-- Project status tracking
CREATE TYPE project_status AS ENUM (
  'draft',
  'active',
  'completed',
  'archived'
);

-- Transformation types
CREATE TYPE transformation_type AS ENUM (
  'exterior_siding',
  'exterior_roofing',
  'exterior_windows',
  'exterior_doors',
  'exterior_paint',
  'exterior_trim',
  'outdoor_deck',
  'outdoor_patio',
  'outdoor_pergola',
  'outdoor_pool',
  'outdoor_kitchen',
  'outdoor_landscaping',
  'outdoor_hardscape',
  'outdoor_lighting',
  'outdoor_fence',
  'full_exterior'
);

-- Transformation status
CREATE TYPE transformation_status AS ENUM (
  'pending',
  'processing',
  'completed',
  'failed',
  'cancelled'
);

-- Subscription tiers
CREATE TYPE subscription_tier AS ENUM (
  'free',
  'pro',
  'business',
  'enterprise'
);

-- Material categories
CREATE TYPE material_category AS ENUM (
  'siding',
  'roofing',
  'decking',
  'fencing',
  'stone',
  'brick',
  'paint',
  'windows',
  'doors',
  'lighting',
  'landscaping',
  'hardscape',
  'pool',
  'pergola',
  'outdoor_kitchen'
);

-- ===========================================
-- CORE TABLES
-- ===========================================

-- User profiles (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  
  -- Location for regional pricing
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'US',
  
  -- Subscription & usage
  subscription_tier subscription_tier DEFAULT 'free',
  subscription_expires_at TIMESTAMPTZ,
  daily_transforms_used INTEGER DEFAULT 0,
  daily_transforms_reset_at DATE DEFAULT CURRENT_DATE,
  total_transforms_count INTEGER DEFAULT 0,
  total_projects_count INTEGER DEFAULT 0,
  
  -- Preferences
  preferences JSONB DEFAULT '{}',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects (user's home visualization projects)
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Project details
  name TEXT NOT NULL,
  description TEXT,
  status project_status DEFAULT 'draft',
  
  -- Property information
  property_address TEXT,
  property_city TEXT,
  property_state TEXT,
  property_zip TEXT,
  property_type TEXT, -- 'single_family', 'townhouse', 'condo', etc.
  property_year_built INTEGER,
  property_sqft INTEGER,
  
  -- Original image
  original_image_url TEXT NOT NULL,
  original_image_path TEXT NOT NULL,
  original_image_metadata JSONB DEFAULT '{}',
  
  -- Thumbnail for listings
  thumbnail_url TEXT,
  
  -- Project settings
  settings JSONB DEFAULT '{}',
  
  -- Tags for organization
  tags TEXT[] DEFAULT '{}',
  
  -- Sharing
  is_public BOOLEAN DEFAULT FALSE,
  share_token TEXT UNIQUE,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  
  -- Indexes
  CONSTRAINT valid_property_year CHECK (property_year_built IS NULL OR (property_year_built >= 1800 AND property_year_built <= EXTRACT(YEAR FROM NOW()) + 1))
);

-- Create index for user projects lookup
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_created_at ON public.projects(created_at DESC);

-- Transformations (AI-generated visualizations)
CREATE TABLE public.transformations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Transformation details
  name TEXT,
  transformation_type transformation_type NOT NULL,
  status transformation_status DEFAULT 'pending',
  
  -- AI configuration
  prompt TEXT NOT NULL,
  negative_prompt TEXT,
  style_preset TEXT,
  strength DECIMAL(3,2) DEFAULT 0.75,
  guidance_scale DECIMAL(4,2) DEFAULT 7.5,
  seed INTEGER,
  
  -- Model info
  model_id TEXT NOT NULL,
  model_version TEXT,
  
  -- Input/Output images
  input_image_url TEXT NOT NULL,
  output_image_url TEXT,
  output_image_path TEXT,
  
  -- Processing info
  replicate_prediction_id TEXT,
  processing_started_at TIMESTAMPTZ,
  processing_completed_at TIMESTAMPTZ,
  processing_duration_ms INTEGER,
  error_message TEXT,
  
  -- Layer information (for stacking)
  layer_order INTEGER DEFAULT 0,
  parent_transformation_id UUID REFERENCES public.transformations(id),
  
  -- Applied changes (detailed breakdown)
  changes_applied JSONB DEFAULT '[]',
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for transformations
CREATE INDEX idx_transformations_project_id ON public.transformations(project_id);
CREATE INDEX idx_transformations_user_id ON public.transformations(user_id);
CREATE INDEX idx_transformations_status ON public.transformations(status);
CREATE INDEX idx_transformations_created_at ON public.transformations(created_at DESC);

-- Cost Estimates
CREATE TABLE public.cost_estimates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  transformation_id UUID REFERENCES public.transformations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Estimate details
  name TEXT,
  description TEXT,
  
  -- Location for regional pricing
  zip_code TEXT NOT NULL,
  region TEXT, -- Calculated region for pricing
  
  -- Cost breakdown
  total_estimate_low DECIMAL(12,2) NOT NULL,
  total_estimate_high DECIMAL(12,2) NOT NULL,
  total_estimate_mid DECIMAL(12,2) GENERATED ALWAYS AS ((total_estimate_low + total_estimate_high) / 2) STORED,
  
  -- Detailed line items
  line_items JSONB NOT NULL DEFAULT '[]',
  -- Structure: [{ category, item, description, quantity, unit, unit_cost_low, unit_cost_high, total_low, total_high }]
  
  -- Labor vs Materials breakdown
  labor_cost_low DECIMAL(12,2) DEFAULT 0,
  labor_cost_high DECIMAL(12,2) DEFAULT 0,
  material_cost_low DECIMAL(12,2) DEFAULT 0,
  material_cost_high DECIMAL(12,2) DEFAULT 0,
  
  -- Additional factors
  permits_estimated DECIMAL(10,2) DEFAULT 0,
  contingency_percent DECIMAL(5,2) DEFAULT 10.00,
  
  -- Pricing data source
  pricing_source TEXT DEFAULT 'internal',
  pricing_date DATE DEFAULT CURRENT_DATE,
  
  -- Notes
  notes TEXT,
  assumptions JSONB DEFAULT '[]',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for cost estimates
CREATE INDEX idx_cost_estimates_project_id ON public.cost_estimates(project_id);
CREATE INDEX idx_cost_estimates_user_id ON public.cost_estimates(user_id);

-- Style Presets (predefined design styles)
CREATE TABLE public.style_presets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Preset details
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL, -- 'architectural', 'color_scheme', 'material', 'era'
  
  -- Visual
  thumbnail_url TEXT,
  example_images TEXT[] DEFAULT '{}',
  
  -- AI configuration
  prompt_template TEXT NOT NULL,
  negative_prompt TEXT,
  recommended_strength DECIMAL(3,2) DEFAULT 0.75,
  recommended_guidance DECIMAL(4,2) DEFAULT 7.5,
  
  -- Applicable transformation types
  applicable_types transformation_type[] NOT NULL,
  
  -- Metadata
  is_active BOOLEAN DEFAULT TRUE,
  is_premium BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  usage_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for style presets
CREATE INDEX idx_style_presets_category ON public.style_presets(category);
CREATE INDEX idx_style_presets_slug ON public.style_presets(slug);

-- Materials Library
CREATE TABLE public.materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Material details
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  category material_category NOT NULL,
  subcategory TEXT,
  
  -- Visual
  thumbnail_url TEXT,
  texture_url TEXT,
  color_hex TEXT,
  
  -- Specifications
  manufacturer TEXT,
  model_number TEXT,
  specifications JSONB DEFAULT '{}',
  
  -- Pricing (per unit)
  unit TEXT NOT NULL, -- 'sqft', 'linear_ft', 'each', etc.
  base_price_low DECIMAL(10,2),
  base_price_high DECIMAL(10,2),
  installation_price_low DECIMAL(10,2),
  installation_price_high DECIMAL(10,2),
  
  -- Regional price adjustments (multipliers by region)
  regional_multipliers JSONB DEFAULT '{}',
  
  -- AI prompt hints
  prompt_keywords TEXT[] DEFAULT '{}',
  
  -- Metadata
  is_active BOOLEAN DEFAULT TRUE,
  is_premium BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for materials
CREATE INDEX idx_materials_category ON public.materials(category);
CREATE INDEX idx_materials_slug ON public.materials(slug);

-- Regional Pricing Data
CREATE TABLE public.regional_pricing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Region identification
  zip_code_prefix TEXT, -- First 3 digits of ZIP
  city TEXT,
  state TEXT NOT NULL,
  region_name TEXT NOT NULL, -- 'Northeast', 'Southeast', 'Midwest', etc.
  metro_area TEXT, -- 'New York Metro', 'LA Metro', etc.
  
  -- Cost of living factors
  labor_multiplier DECIMAL(4,2) DEFAULT 1.00,
  material_multiplier DECIMAL(4,2) DEFAULT 1.00,
  permit_multiplier DECIMAL(4,2) DEFAULT 1.00,
  
  -- Average labor rates (per hour)
  general_labor_rate DECIMAL(8,2),
  skilled_labor_rate DECIMAL(8,2),
  specialty_labor_rate DECIMAL(8,2),
  
  -- Metadata
  data_source TEXT,
  effective_date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for regional pricing
CREATE INDEX idx_regional_pricing_zip_prefix ON public.regional_pricing(zip_code_prefix);
CREATE INDEX idx_regional_pricing_state ON public.regional_pricing(state);

-- Project Comparisons (saved before/after comparisons)
CREATE TABLE public.project_comparisons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Comparison details
  name TEXT,
  description TEXT,
  
  -- Images being compared
  before_image_url TEXT NOT NULL,
  after_image_url TEXT NOT NULL,
  transformation_id UUID REFERENCES public.transformations(id) ON DELETE SET NULL,
  
  -- Comparison metadata
  comparison_type TEXT DEFAULT 'before_after', -- 'before_after', 'side_by_side', 'overlay'
  
  -- Sharing
  is_public BOOLEAN DEFAULT FALSE,
  share_token TEXT UNIQUE,
  view_count INTEGER DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for comparisons
CREATE INDEX idx_project_comparisons_project_id ON public.project_comparisons(project_id);
CREATE INDEX idx_project_comparisons_user_id ON public.project_comparisons(user_id);

-- User Activity Log (for analytics and debugging)
CREATE TABLE public.activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  -- Activity details
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  
  -- Context
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  
  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for activity log
CREATE INDEX idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX idx_activity_log_action ON public.activity_log(action);
CREATE INDEX idx_activity_log_created_at ON public.activity_log(created_at DESC);

-- Partitioning for activity log (by month) - for production scale
-- Note: Implement partitioning when data volume requires it

-- ===========================================
-- FUNCTIONS
-- ===========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to reset daily transform count
CREATE OR REPLACE FUNCTION reset_daily_transforms()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.daily_transforms_reset_at < CURRENT_DATE THEN
    NEW.daily_transforms_used = 0;
    NEW.daily_transforms_reset_at = CURRENT_DATE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to increment transform count
CREATE OR REPLACE FUNCTION increment_transform_count()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    UPDATE public.profiles 
    SET 
      daily_transforms_used = daily_transforms_used + 1,
      total_transforms_count = total_transforms_count + 1
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to increment project count
CREATE OR REPLACE FUNCTION increment_project_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles 
  SET total_projects_count = total_projects_count + 1
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to generate share token
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TEXT AS $$
BEGIN
  RETURN encode(gen_random_bytes(16), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to get regional pricing multiplier
CREATE OR REPLACE FUNCTION get_regional_multiplier(p_zip_code TEXT)
RETURNS TABLE(labor_mult DECIMAL, material_mult DECIMAL, permit_mult DECIMAL, region TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(rp.labor_multiplier, 1.00),
    COALESCE(rp.material_multiplier, 1.00),
    COALESCE(rp.permit_multiplier, 1.00),
    COALESCE(rp.region_name, 'National Average')
  FROM public.regional_pricing rp
  WHERE rp.zip_code_prefix = LEFT(p_zip_code, 3)
    AND rp.is_active = TRUE
  ORDER BY rp.effective_date DESC
  LIMIT 1;
  
  -- If no match found, return defaults
  IF NOT FOUND THEN
    RETURN QUERY SELECT 1.00::DECIMAL, 1.00::DECIMAL, 1.00::DECIMAL, 'National Average'::TEXT;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- TRIGGERS
-- ===========================================

-- Updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transformations_updated_at
  BEFORE UPDATE ON public.transformations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_estimates_updated_at
  BEFORE UPDATE ON public.cost_estimates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_style_presets_updated_at
  BEFORE UPDATE ON public.style_presets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Daily transform reset trigger
CREATE TRIGGER reset_daily_transforms_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION reset_daily_transforms();

-- Transform count increment trigger
CREATE TRIGGER increment_transform_count_trigger
  AFTER INSERT OR UPDATE ON public.transformations
  FOR EACH ROW EXECUTE FUNCTION increment_transform_count();

-- Project count increment trigger
CREATE TRIGGER increment_project_count_trigger
  AFTER INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION increment_project_count();

-- ===========================================
-- ROW LEVEL SECURITY (RLS)
-- ===========================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.style_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regional_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view own projects"
  ON public.projects FOR SELECT
  USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can create own projects"
  ON public.projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON public.projects FOR DELETE
  USING (auth.uid() = user_id);

-- Transformations policies
CREATE POLICY "Users can view own transformations"
  ON public.transformations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own transformations"
  ON public.transformations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transformations"
  ON public.transformations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transformations"
  ON public.transformations FOR DELETE
  USING (auth.uid() = user_id);

-- Cost estimates policies
CREATE POLICY "Users can view own cost estimates"
  ON public.cost_estimates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own cost estimates"
  ON public.cost_estimates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cost estimates"
  ON public.cost_estimates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cost estimates"
  ON public.cost_estimates FOR DELETE
  USING (auth.uid() = user_id);

-- Style presets - public read access
CREATE POLICY "Anyone can view active style presets"
  ON public.style_presets FOR SELECT
  USING (is_active = TRUE);

-- Materials - public read access
CREATE POLICY "Anyone can view active materials"
  ON public.materials FOR SELECT
  USING (is_active = TRUE);

-- Regional pricing - public read access
CREATE POLICY "Anyone can view regional pricing"
  ON public.regional_pricing FOR SELECT
  USING (is_active = TRUE);

-- Project comparisons policies
CREATE POLICY "Users can view own comparisons or public ones"
  ON public.project_comparisons FOR SELECT
  USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can create own comparisons"
  ON public.project_comparisons FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comparisons"
  ON public.project_comparisons FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comparisons"
  ON public.project_comparisons FOR DELETE
  USING (auth.uid() = user_id);

-- Activity log - users can only see their own
CREATE POLICY "Users can view own activity"
  ON public.activity_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert activity"
  ON public.activity_log FOR INSERT
  WITH CHECK (TRUE);

-- ===========================================
-- STORAGE BUCKETS
-- ===========================================

-- Create storage buckets (run in Supabase dashboard or via API)
-- These are documented here for reference

-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES 
--   ('project-images', 'project-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
--   ('transformations', 'transformations', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
--   ('thumbnails', 'thumbnails', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
--   ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- Storage policies would be configured in Supabase dashboard

-- ===========================================
-- SEED DATA - STYLE PRESETS
-- ===========================================

INSERT INTO public.style_presets (name, slug, description, category, prompt_template, negative_prompt, applicable_types, sort_order) VALUES
-- Architectural Styles
('Modern Farmhouse', 'modern-farmhouse', 'Clean lines with rustic charm, board and batten siding, metal roofing accents', 'architectural', 'modern farmhouse style exterior, board and batten siding, clean lines, large windows, covered porch, metal roof accents, white and dark gray color scheme, professional architectural photography', 'cartoon, illustration, blurry, low quality, distorted', ARRAY['exterior_siding', 'exterior_roofing', 'full_exterior']::transformation_type[], 1),

('Contemporary', 'contemporary', 'Sleek, minimalist design with flat roofs, large glass panels, and geometric shapes', 'architectural', 'contemporary modern architecture, flat roof, floor to ceiling windows, geometric shapes, minimalist design, concrete and glass, neutral colors, architectural digest style photography', 'traditional, ornate, cluttered, old fashioned', ARRAY['exterior_siding', 'exterior_roofing', 'exterior_windows', 'full_exterior']::transformation_type[], 2),

('Craftsman', 'craftsman', 'Arts and crafts inspired with tapered columns, exposed rafters, and natural materials', 'architectural', 'craftsman bungalow style home, tapered columns on stone pedestals, exposed rafter tails, low-pitched roof, natural wood and stone materials, covered front porch, warm earth tones', 'modern, minimalist, industrial', ARRAY['exterior_siding', 'exterior_roofing', 'full_exterior']::transformation_type[], 3),

('Colonial', 'colonial', 'Symmetrical facade with centered door, multi-pane windows, and traditional details', 'architectural', 'colonial style home exterior, symmetrical facade, centered front door with pediment, multi-pane windows with shutters, brick or clapboard siding, traditional American architecture', 'modern, asymmetrical, contemporary', ARRAY['exterior_siding', 'exterior_windows', 'exterior_doors', 'full_exterior']::transformation_type[], 4),

('Mediterranean', 'mediterranean', 'Stucco walls, terracotta roof tiles, arched windows and doorways', 'architectural', 'mediterranean villa style exterior, stucco walls in warm earth tones, terracotta barrel tile roof, arched windows and doorways, wrought iron details, lush landscaping', 'cold colors, modern, flat roof', ARRAY['exterior_siding', 'exterior_roofing', 'exterior_windows', 'full_exterior']::transformation_type[], 5),

('Mid-Century Modern', 'mid-century-modern', 'Post-and-beam construction, large windows, integration with nature', 'architectural', 'mid-century modern home, post and beam construction, floor to ceiling windows, flat or low-pitched roof, clean lines, integration with landscape, 1950s architectural style', 'ornate, traditional, victorian', ARRAY['exterior_siding', 'exterior_roofing', 'exterior_windows', 'full_exterior']::transformation_type[], 6),

('Coastal', 'coastal', 'Light colors, natural materials, elevated construction, relaxed beach aesthetic', 'architectural', 'coastal beach house style, light blue and white color scheme, shingle siding, elevated construction, large windows, wraparound porch, nautical details, relaxed aesthetic', 'dark colors, heavy materials, landlocked', ARRAY['exterior_siding', 'exterior_paint', 'outdoor_deck', 'full_exterior']::transformation_type[], 7),

('Tudor', 'tudor', 'Decorative half-timbering, steeply pitched roofs, tall chimneys', 'architectural', 'tudor style home, decorative half-timbering, steeply pitched roof, prominent chimney, leaded glass windows, brick and stucco exterior, English cottage aesthetic', 'modern, flat roof, minimalist', ARRAY['exterior_siding', 'exterior_roofing', 'full_exterior']::transformation_type[], 8),

-- Color Schemes
('Monochromatic Gray', 'mono-gray', 'Sophisticated grays from light to charcoal', 'color_scheme', 'exterior painted in sophisticated gray color scheme, ranging from light dove gray to charcoal, white trim accents, cohesive monochromatic design', 'colorful, bright, warm tones', ARRAY['exterior_paint', 'exterior_siding']::transformation_type[], 20),

('Classic White', 'classic-white', 'Timeless white exterior with black accents', 'color_scheme', 'classic white painted exterior, crisp white siding, black window frames and shutters, high contrast, timeless elegant design', 'colorful, aged, yellowed', ARRAY['exterior_paint', 'exterior_siding']::transformation_type[], 21),

('Navy and White', 'navy-white', 'Bold navy blue with crisp white trim', 'color_scheme', 'navy blue exterior siding, crisp white trim and window frames, nautical inspired, bold sophisticated color combination', 'muted, beige, brown', ARRAY['exterior_paint', 'exterior_siding']::transformation_type[], 22),

('Earth Tones', 'earth-tones', 'Warm browns, tans, and natural stone colors', 'color_scheme', 'warm earth tone exterior, brown and tan color palette, natural stone accents, organic colors that blend with landscape', 'cool colors, bright colors, artificial', ARRAY['exterior_paint', 'exterior_siding']::transformation_type[], 23),

('Black Modern', 'black-modern', 'Dramatic black exterior for modern homes', 'color_scheme', 'dramatic black exterior siding, matte black finish, modern architecture, bold statement design, natural wood or metal accents', 'traditional, light colors, ornate', ARRAY['exterior_paint', 'exterior_siding']::transformation_type[], 24),

-- Outdoor Living
('Resort Oasis', 'resort-oasis', 'Luxurious pool area with tropical landscaping', 'outdoor', 'luxury resort style backyard, swimming pool with spa, tropical landscaping, outdoor living area, lounge seating, ambient lighting, palm trees, paradise aesthetic', 'desert, minimal, cold climate', ARRAY['outdoor_pool', 'outdoor_landscaping', 'outdoor_lighting']::transformation_type[], 40),

('Modern Entertaining', 'modern-entertaining', 'Sleek outdoor kitchen and dining space', 'outdoor', 'modern outdoor kitchen and entertaining space, built-in grill and appliances, bar seating, covered dining area, string lights, contemporary furniture, perfect for hosting', 'rustic, cluttered, small space', ARRAY['outdoor_kitchen', 'outdoor_patio', 'outdoor_lighting']::transformation_type[], 41),

('Cozy Retreat', 'cozy-retreat', 'Intimate deck space with fire pit and comfortable seating', 'outdoor', 'cozy backyard retreat, wooden deck with built-in seating, fire pit as focal point, string lights, comfortable cushions and blankets, intimate gathering space', 'large, open, formal', ARRAY['outdoor_deck', 'outdoor_lighting']::transformation_type[], 42),

('Natural Escape', 'natural-escape', 'Organic landscaping that blends with surroundings', 'outdoor', 'natural organic landscape design, native plants, meandering stone pathways, natural pond or water feature, seamless integration with natural surroundings, sustainable design', 'formal, manicured, artificial', ARRAY['outdoor_landscaping', 'outdoor_hardscape']::transformation_type[], 43);

-- ===========================================
-- SEED DATA - REGIONAL PRICING (Sample)
-- ===========================================

INSERT INTO public.regional_pricing (zip_code_prefix, state, region_name, metro_area, labor_multiplier, material_multiplier, permit_multiplier, general_labor_rate, skilled_labor_rate) VALUES
-- Northeast (Higher costs)
('100', 'NY', 'Northeast', 'New York Metro', 1.45, 1.25, 1.30, 35.00, 65.00),
('021', 'MA', 'Northeast', 'Boston Metro', 1.35, 1.20, 1.25, 32.00, 58.00),
('191', 'PA', 'Northeast', 'Philadelphia Metro', 1.20, 1.15, 1.15, 28.00, 52.00),

-- Southeast (Moderate costs)
('303', 'GA', 'Southeast', 'Atlanta Metro', 1.00, 1.00, 1.00, 22.00, 42.00),
('331', 'FL', 'Southeast', 'Miami Metro', 1.15, 1.10, 1.20, 25.00, 48.00),
('275', 'NC', 'Southeast', 'Raleigh Metro', 0.95, 0.95, 0.95, 21.00, 40.00),

-- Midwest (Lower costs)
('606', 'IL', 'Midwest', 'Chicago Metro', 1.20, 1.10, 1.15, 28.00, 52.00),
('481', 'MI', 'Midwest', 'Detroit Metro', 0.95, 0.95, 1.00, 22.00, 42.00),
('554', 'MN', 'Midwest', 'Minneapolis Metro', 1.05, 1.00, 1.05, 24.00, 45.00),

-- Southwest (Varies)
('852', 'AZ', 'Southwest', 'Phoenix Metro', 0.95, 1.00, 0.95, 22.00, 42.00),
('750', 'TX', 'Southwest', 'Dallas Metro', 0.90, 0.95, 0.90, 20.00, 38.00),
('891', 'NV', 'Southwest', 'Las Vegas Metro', 1.05, 1.05, 1.00, 24.00, 45.00),

-- West Coast (Higher costs)
('900', 'CA', 'West', 'Los Angeles Metro', 1.40, 1.30, 1.35, 35.00, 65.00),
('941', 'CA', 'West', 'San Francisco Metro', 1.55, 1.40, 1.45, 40.00, 75.00),
('980', 'WA', 'West', 'Seattle Metro', 1.30, 1.20, 1.25, 32.00, 58.00),

-- Mountain (Moderate)
('802', 'CO', 'Mountain', 'Denver Metro', 1.10, 1.05, 1.10, 26.00, 48.00),
('841', 'UT', 'Mountain', 'Salt Lake City Metro', 1.00, 1.00, 1.00, 23.00, 43.00);

-- ===========================================
-- INDEXES FOR PERFORMANCE
-- ===========================================

-- Composite indexes for common queries
CREATE INDEX idx_projects_user_status ON public.projects(user_id, status);
CREATE INDEX idx_transformations_project_status ON public.transformations(project_id, status);
CREATE INDEX idx_transformations_user_type ON public.transformations(user_id, transformation_type);

-- Full text search indexes (for future search functionality)
CREATE INDEX idx_projects_name_gin ON public.projects USING gin(to_tsvector('english', name));
CREATE INDEX idx_style_presets_name_gin ON public.style_presets USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_materials_name_gin ON public.materials USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- ===========================================
-- COMMENTS FOR DOCUMENTATION
-- ===========================================

COMMENT ON TABLE public.profiles IS 'Extended user profiles with subscription and usage tracking';
COMMENT ON TABLE public.projects IS 'User home visualization projects containing original images and metadata';
COMMENT ON TABLE public.transformations IS 'AI-generated image transformations for projects';
COMMENT ON TABLE public.cost_estimates IS 'Cost estimates generated for transformations with regional pricing';
COMMENT ON TABLE public.style_presets IS 'Predefined design styles for transformations';
COMMENT ON TABLE public.materials IS 'Library of materials with pricing for cost estimation';
COMMENT ON TABLE public.regional_pricing IS 'Regional cost multipliers for accurate estimates';
COMMENT ON TABLE public.project_comparisons IS 'Saved before/after comparisons for sharing';
COMMENT ON TABLE public.activity_log IS 'User activity tracking for analytics';
