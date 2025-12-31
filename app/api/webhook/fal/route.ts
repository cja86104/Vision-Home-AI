import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { storeInCache } from '@/lib/ai/cache';

// =============================================================================
// FAL WEBHOOK PAYLOAD TYPES
// =============================================================================

interface FalWebhookPayload {
  request_id: string;
  status: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS';
  payload?: {
    images?: Array<{ url: string }>;
    timings?: { inference: number };
    seed?: number;
  };
  error?: string;
}

/**
 * Parse and validate FAL webhook payload
 */
function parseWebhookPayload(body: unknown): FalWebhookPayload | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const payload = body as Record<string, unknown>;

  if (!payload.request_id || typeof payload.request_id !== 'string') {
    return null;
  }

  if (!payload.status || typeof payload.status !== 'string') {
    return null;
  }

  return {
    request_id: payload.request_id,
    status: payload.status as FalWebhookPayload['status'],
    payload: payload.payload as FalWebhookPayload['payload'],
    error: payload.error as string | undefined,
  };
}

// =============================================================================
// POST - Handle FAL.ai Webhook
// =============================================================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = parseWebhookPayload(body);

    if (!payload) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { request_id, status, payload: resultPayload, error } = payload;

    const supabase = createAdminClient();

    // Find transformation by provider_request_id (we store FAL request ID here)
    const { data: transformation, error: fetchError } = await supabase
      .from('transformations')
      .select('*')
      .eq('provider_request_id', request_id)
      .single();

    if (fetchError || !transformation) {
      console.error('Transformation not found for request:', request_id);
      return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
    }

    if (status === 'COMPLETED' && resultPayload?.images?.[0]) {
      const outputUrl = resultPayload.images[0].url;
      const processingTime = resultPayload.timings?.inference;
      const seed = resultPayload.seed;

      // Calculate processing duration
      const processingStarted = transformation.processing_started_at 
        ? new Date(transformation.processing_started_at) 
        : null;
      const processingDurationMs = processingStarted
        ? Date.now() - processingStarted.getTime()
        : processingTime ? Math.round(processingTime * 1000) : null;

      // Update transformation
      await supabase
        .from('transformations')
        .update({
          status: 'completed',
          output_image_url: outputUrl,
          processing_completed_at: new Date().toISOString(),
          processing_duration_ms: processingDurationMs,
          seed,
          updated_at: new Date().toISOString(),
        })
        .eq('id', transformation.id);

      // Store in cache for future use
      const cacheKey = `${transformation.input_image_url}:${transformation.transformation_type}:${transformation.strength}`;
      
      try {
        await storeInCache({
          cacheKey,
          outputUrl,
          originalImageHash: transformation.input_image_url.split('/').pop() || '',
          prompt: transformation.prompt || '',
          transformationType: transformation.transformation_type,
          settings: {
            strength: transformation.strength,
            guidanceScale: transformation.guidance_scale || 7.5,
            steps: 35,
            seed,
          },
          userId: transformation.user_id,
        });
      } catch (cacheError) {
        // Don't fail the webhook if caching fails
        console.error('Failed to cache transformation:', cacheError);
      }

      console.log(`Transformation ${transformation.id} completed`);
    } else if (status === 'FAILED') {
      await supabase
        .from('transformations')
        .update({
          status: 'failed',
          error_message: error || 'Unknown error',
          updated_at: new Date().toISOString(),
        })
        .eq('id', transformation.id);

      console.log(`Transformation ${transformation.id} failed:`, error);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// =============================================================================
// OPTIONS - CORS preflight
// =============================================================================

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
