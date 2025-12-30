import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

// =============================================================================
// GET - List style presets
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await getCurrentProfile();
  const userTier = profile?.subscription_tier || 'pro';

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const type = searchParams.get('type');
  const search = searchParams.get('search');

  const supabase = await createServerClient();

  let query = supabase
    .from('style_presets')
    .select(`
      id,
      name,
      slug,
      description,
      category,
      preview_image_url,
      applicable_types,
      required_tier,
      is_active,
      sort_order
    `)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (category) {
    query = query.eq('category', category);
  }

  if (type) {
    query = query.contains('applicable_types', [type]);
  }

  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data: presets, error } = await query;

  if (error) {
    console.error('Error fetching presets:', error);
    return NextResponse.json({ error: 'Failed to fetch presets' }, { status: 500 });
  }

  // Add isLocked flag based on user's tier
  const tierHierarchy: Record<string, number> = {
    pro: 1,
    business: 2,
  };

  const enrichedPresets = presets?.map((preset) => ({
    ...preset,
    isLocked: preset.required_tier
      ? tierHierarchy[preset.required_tier] > tierHierarchy[userTier]
      : false,
  }));

  return NextResponse.json(enrichedPresets || []);
}

// =============================================================================
// GET by slug - Get single preset
// =============================================================================

export async function POST(request: NextRequest) {
  // Using POST for getting single preset by slug to allow body
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { slug } = await request.json();

    if (!slug) {
      return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
    }

    const supabase = await createServerClient();

    const { data: preset, error } = await supabase
      .from('style_presets')
      .select(`
        id,
        name,
        slug,
        description,
        category,
        preview_image_url,
        prompt_template,
        applicable_types,
        required_tier,
        settings
      `)
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error || !preset) {
      return NextResponse.json({ error: 'Preset not found' }, { status: 404 });
    }

    const profile = await getCurrentProfile();
    const userTier = profile?.subscription_tier || 'pro';

    const tierHierarchy: Record<string, number> = {
      pro: 1,
      business: 2,
    };

    const isLocked = preset.required_tier
      ? tierHierarchy[preset.required_tier] > tierHierarchy[userTier]
      : false;

    return NextResponse.json({
      ...preset,
      isLocked,
    });
  } catch (error) {
    console.error('Error fetching preset:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
