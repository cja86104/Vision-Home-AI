import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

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

  // Check subscription status
  if (profile.subscription_status !== 'active') {
    return NextResponse.json(
      { error: 'Active subscription required' },
      { status: 403 }
    );
  }

  // Check daily transform limit
  const dailyLimit = profile.subscription_tier === 'business' ? 200 : 50;
  if (profile.daily_transform_count >= dailyLimit) {
    return NextResponse.json(
      { error: 'Daily transformation limit reached. Resets at midnight.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const {
      projectId,
      transformationType,
      stylePresetSlug,
      inputImageUrl,
      strength = 0.75,
      customPrompt,
      season,
      timeOfDay,
    } = body;

    if (!projectId || !transformationType || !inputImageUrl) {
      return NextResponse.json(
        { error: 'Project ID, transformation type, and input image URL are required' },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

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

    // Get style preset if specified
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

    // Check for cached result
    const cacheKey = `${inputImageUrl}:${transformationType}:${stylePresetSlug || 'auto'}:${strength}`;
    const { data: cached } = await supabase
      .from('transformation_cache')
      .select('output_url')
      .eq('cache_key', cacheKey)
      .single();

    if (cached?.output_url) {
      // Return cached result
      const { data: transformation } = await supabase
        .from('transformations')
        .insert({
          user_id: user.id,
          project_id: projectId,
          transformation_type: transformationType,
          style_preset_id: stylePresetId,
          input_image_url: inputImageUrl,
          output_image_url: cached.output_url,
          strength,
          custom_prompt: customPrompt,
          status: 'completed',
          from_cache: true,
        })
        .select('id')
        .single();

      return NextResponse.json({
        transformationId: transformation?.id,
        outputUrl: cached.output_url,
        fromCache: true,
      });
    }

    // Create pending transformation
    const { data: transformation, error: insertError } = await supabase
      .from('transformations')
      .insert({
        user_id: user.id,
        project_id: projectId,
        transformation_type: transformationType,
        style_preset_id: stylePresetId,
        input_image_url: inputImageUrl,
        strength,
        custom_prompt: customPrompt,
        season,
        time_of_day: timeOfDay,
        status: 'pending',
      })
      .select('id')
      .single();

    if (insertError || !transformation) {
      console.error('Failed to create transformation:', insertError);
      return NextResponse.json({ error: 'Failed to create transformation' }, { status: 500 });
    }

    // Build prompt
    const prompt = buildTransformationPrompt({
      transformationType,
      stylePrompt,
      customPrompt,
      strength,
      season,
      timeOfDay,
    });

    // Queue transformation for processing
    await queueTransformationJob({
      transformationId: transformation.id,
      inputImageUrl,
      prompt,
      strength,
      userId: user.id,
      cacheKey,
    });

    // Increment daily count
    await supabase
      .from('profiles')
      .update({ daily_transform_count: profile.daily_transform_count + 1 })
      .eq('id', user.id);

    return NextResponse.json({
      transformationId: transformation.id,
      requestId: transformation.id,
      status: 'pending',
    });
  } catch (error) {
    console.error('Transformation error:', error);
    return NextResponse.json({ error: 'Failed to process transformation' }, { status: 500 });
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
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '20');

  const supabase = await createServerClient();

  let query = supabase
    .from('transformations')
    .select(`
      id,
      transformation_type,
      status,
      input_image_url,
      output_image_url,
      estimated_cost,
      strength,
      created_at,
      style_presets (
        id,
        name,
        slug
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  if (status) {
    query = query.eq('status', status);
  }

  const { data: transformations, error } = await query;

  if (error) {
    console.error('Error fetching transformations:', error);
    return NextResponse.json({ error: 'Failed to fetch transformations' }, { status: 500 });
  }

  return NextResponse.json({ transformations });
}

// =============================================================================
// HELPERS
// =============================================================================

interface PromptParams {
  transformationType: string;
  stylePrompt?: string;
  customPrompt?: string;
  strength: number;
  season?: string;
  timeOfDay?: string;
}

function buildTransformationPrompt(params: PromptParams): string {
  const { transformationType, stylePrompt, customPrompt, strength, season, timeOfDay } = params;

  const typePrompts: Record<string, string> = {
    siding: 'Transform the exterior siding of this house',
    roofing: 'Transform the roof of this house',
    windows: 'Transform the windows of this house',
    doors: 'Transform the entry door of this house',
    paint: 'Repaint the exterior of this house',
    trim: 'Update the trim and accents of this house',
    deck: 'Add or transform the deck of this house',
    patio: 'Add or transform the patio area',
    pergola: 'Add a pergola to this outdoor space',
    pool: 'Add a pool to this backyard',
    outdoor_kitchen: 'Add an outdoor kitchen to this space',
    fence: 'Add or transform the fencing',
    lawn: 'Transform the lawn and turf',
    plants: 'Add plants and landscaping',
    trees: 'Add or transform the trees',
    hardscape: 'Transform the hardscape elements',
    outdoor_lighting: 'Add landscape lighting',
    driveway: 'Transform the driveway',
    living_room: 'Redesign this living room',
    kitchen: 'Redesign this kitchen',
    bathroom: 'Redesign this bathroom',
    bedroom: 'Redesign this bedroom',
    flooring: 'Transform the flooring',
    interior_paint: 'Repaint the interior walls',
  };

  let prompt = typePrompts[transformationType] || `Transform this home with ${transformationType}`;

  if (stylePrompt) {
    prompt += `. ${stylePrompt}`;
  }

  if (customPrompt) {
    prompt += `. ${customPrompt}`;
  }

  if (season) {
    const seasonDescriptions: Record<string, string> = {
      spring: 'Show during spring with blooming flowers',
      summer: 'Show during summer with lush green vegetation',
      fall: 'Show during fall with autumn colors',
      winter: 'Show during winter with bare trees',
    };
    prompt += `. ${seasonDescriptions[season] || ''}`;
  }

  if (timeOfDay) {
    const timeDescriptions: Record<string, string> = {
      morning: 'with soft morning light',
      midday: 'with bright midday sunlight',
      afternoon: 'with warm afternoon light',
      evening: 'during golden hour with warm sunset tones',
      night: 'at night with landscape lighting',
    };
    prompt += ` ${timeDescriptions[timeOfDay] || ''}`;
  }

  prompt += '. Photorealistic result, high quality, professional photography.';

  return prompt;
}

interface JobParams {
  transformationId: string;
  inputImageUrl: string;
  prompt: string;
  strength: number;
  userId: string;
  cacheKey: string;
}

async function queueTransformationJob(params: JobParams): Promise<void> {
  // In production, this would queue to a job processor (e.g., BullMQ, AWS SQS)
  // For now, we'll call the AI service directly or use a webhook pattern
  
  const supabase = createAdminClient();

  // Update status to processing
  await supabase
    .from('transformations')
    .update({ status: 'processing' })
    .eq('id', params.transformationId);

  // In a real implementation:
  // 1. Queue job to processing service
  // 2. Processing service calls AI API (Replicate, RunPod, etc.)
  // 3. Processing service uploads result to storage
  // 4. Processing service updates transformation record
  // 5. Processing service caches result

  // For demo purposes, we'll simulate this with a delay
  // In production, replace with actual AI integration
  
  try {
    // Call your AI transformation service here
    // const result = await callAIService(params);
    
    // Simulate processing time
    // The actual transformation would happen in a background worker
    console.log('Transformation queued:', params.transformationId);
  } catch (error) {
    console.error('Failed to queue transformation:', error);
    await supabase
      .from('transformations')
      .update({ status: 'failed', error_message: 'Failed to queue transformation' })
      .eq('id', params.transformationId);
  }
}
