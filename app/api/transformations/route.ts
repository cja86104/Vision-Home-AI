import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { transform } from '@/lib/ai/fal';

// =============================================================================
// COST CONTROLS - NO FREE TIER
// =============================================================================

const DAILY_LIMITS = {
  pro: 50,
  business: 200,
  enterprise: 1000,
};

const COOLDOWN_SECONDS = 10;
const MAX_PER_PROJECT = 20;

// =============================================================================
// POST - Create new transformation
// =============================================================================

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await getCurrentProfile();
  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  // SUBSCRIPTION REQUIRED - NO FREE TIER
  if (profile.subscription_status !== 'active') {
    return NextResponse.json(
      { error: 'Active subscription required' },
      { status: 403 }
    );
  }

  // Daily limit by tier
  const tier = profile.subscription_tier as keyof typeof DAILY_LIMITS;
  const dailyLimit = DAILY_LIMITS[tier] || 50;
  const dailyUsed = profile.daily_transforms_used || 0;

  if (dailyUsed >= dailyLimit) {
    return NextResponse.json(
      { error: `Daily limit reached (${dailyUsed}/${dailyLimit}). Resets at midnight.` },
      { status: 429 }
    );
  }

  const supabase = await createServerClient();

  try {
    const body = await request.json();
    const {
      projectId,
      transformationType,
      stylePresetSlug,
      inputImageUrl,
      strength = 0.55,
      customPrompt,
      season,
      timeOfDay,
      metadata,
    } = body;

    if (!projectId || !transformationType || !inputImageUrl) {
      return NextResponse.json(
        { error: 'Project ID, transformation type, and input image URL are required' },
        { status: 400 }
      );
    }

    // Cooldown check
    const { data: lastTransform } = await supabase
      .from('transformations')
      .select('created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (lastTransform) {
      const secondsSinceLast = (Date.now() - new Date(lastTransform.created_at).getTime()) / 1000;
      if (secondsSinceLast < COOLDOWN_SECONDS) {
        return NextResponse.json(
          { error: `Please wait ${Math.ceil(COOLDOWN_SECONDS - secondsSinceLast)} seconds` },
          { status: 429 }
        );
      }
    }

    // Max per project check
    const { count } = await supabase
      .from('transformations')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId);

    if ((count || 0) >= MAX_PER_PROJECT) {
      return NextResponse.json(
        { error: `Maximum ${MAX_PER_PROJECT} transformations per project. Create a new project.` },
        { status: 429 }
      );
    }

    // Verify project ownership
    const { data: project } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Get style preset
    let stylePresetId: string | null = null;
    let stylePrompt = '';

    if (stylePresetSlug) {
      const { data: preset } = await supabase
        .from('style_presets')
        .select('id, prompt_template')
        .eq('slug', stylePresetSlug)
        .single();

      if (preset) {
        stylePresetId = preset.id;
        stylePrompt = preset.prompt_template || '';
      }
    }

    // Build prompt
    const prompt = buildPrompt(transformationType, stylePrompt, customPrompt, season, timeOfDay);

    // Create transformation record
    const { data: transformation, error: insertError } = await supabase
      .from('transformations')
      .insert({
        user_id: user.id,
        project_id: projectId,
        transformation_type: transformationType,
        style_preset_id: stylePresetId,
        input_image_url: inputImageUrl,
        strength,
        prompt,
        custom_prompt: customPrompt,
        season,
        time_of_day: timeOfDay,
        status: 'processing',
        from_cache: false,
        metadata,
      })
      .select('id')
      .single();

    if (insertError || !transformation) {
      console.error('Insert error:', insertError);
      return NextResponse.json({ error: 'Failed to create transformation' }, { status: 500 });
    }

    // Increment daily count
    await supabase
      .from('profiles')
      .update({ daily_transforms_used: dailyUsed + 1 })
      .eq('id', user.id);

    // CALL FAL.AI - NO CACHE
    try {
      console.log('FAL.AI REQUEST:', {
        id: transformation.id,
        type: transformationType,
        input: inputImageUrl.substring(0, 60),
      });

      const result = await transform({
        imageUrl: inputImageUrl,
        prompt,
        strength,
        negativePrompt: 'different house, different building, wrong house, different angle, blurry, low quality, distorted, cartoon, anime, painting, sketch',
      });

      console.log('FAL.AI SUCCESS:', result.imageUrl.substring(0, 60));

      // Update with result
      const adminClient = createAdminClient();
      await adminClient
        .from('transformations')
        .update({
          output_image_url: result.imageUrl,
          status: 'completed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', transformation.id);

      return NextResponse.json({
        transformationId: transformation.id,
        outputUrl: result.imageUrl,
        status: 'completed',
      });

    } catch (aiError) {
      console.error('FAL.AI ERROR:', aiError);

      const adminClient = createAdminClient();
      await adminClient
        .from('transformations')
        .update({
          status: 'failed',
          error_message: aiError instanceof Error ? aiError.message : 'Failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', transformation.id);

      // Refund daily count
      await supabase
        .from('profiles')
        .update({ daily_transforms_used: dailyUsed })
        .eq('id', user.id);

      return NextResponse.json(
        { error: 'AI transformation failed', details: aiError instanceof Error ? aiError.message : 'Unknown' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Failed to process' }, { status: 500 });
  }
}

// =============================================================================
// GET - List transformations
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  const limit = parseInt(searchParams.get('limit') || '20');

  const supabase = await createServerClient();

  let query = supabase
    .from('transformations')
    .select('id, transformation_type, status, input_image_url, output_image_url, strength, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }

  return NextResponse.json({ transformations: data });
}

// =============================================================================
// PROMPT BUILDER
// =============================================================================

function buildPrompt(
  type: string,
  stylePrompt?: string,
  customPrompt?: string,
  season?: string,
  timeOfDay?: string
): string {
  const prompts: Record<string, string> = {
    siding: 'In this exact image, change only the siding while keeping everything else identical',
    roofing: 'In this exact image, change only the roof while keeping the same house',
    windows: 'In this exact image, replace only the windows while keeping everything else',
    doors: 'In this exact image, replace only the door while keeping everything else',
    exterior_paint: 'In this exact image, repaint the exterior while keeping the same house',
    deck: 'In this exact image, add a deck while keeping the same house',
    patio: 'In this exact image, add a patio while keeping the same house',
    pool: 'In this exact image, add a pool while keeping the same house visible',
    landscaping: 'In this exact image, add landscaping while keeping the same house',
    fencing: 'In this exact image, add fencing while keeping the same house',
  };

  let prompt = 'IMPORTANT: Same house, same angle, same perspective. ';
  prompt += prompts[type] || `In this exact image, add ${type.replace(/_/g, ' ')} while keeping the house`;
  prompt += '. Photorealistic, professional real estate photography';

  if (stylePrompt) prompt += `. ${stylePrompt}`;
  if (customPrompt) prompt += `. ${customPrompt}`;
  if (season) prompt += `, ${season} season`;
  if (timeOfDay) prompt += `, ${timeOfDay} lighting`;

  return prompt;
}
