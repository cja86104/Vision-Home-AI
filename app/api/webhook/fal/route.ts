import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { parseWebhookPayload } from '@/lib/ai/fal';
import { storeInCache } from '@/lib/ai/cache';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = parseWebhookPayload(body);

    if (!payload) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { request_id, status, payload: resultPayload, error } = payload;

    const supabase = createAdminClient();

    // Find transformation by fal_request_id
    const { data: transformation, error: fetchError } = await supabase
      .from('transformations')
      .select('*')
      .eq('fal_request_id', request_id)
      .single();

    if (fetchError || !transformation) {
      console.error('Transformation not found for request:', request_id);
      return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
    }

    if (status === 'COMPLETED' && resultPayload?.images?.[0]) {
      const outputUrl = resultPayload.images[0].url;
      const processingTime = resultPayload.timings?.inference;
      const seed = resultPayload.seed;

      // Update transformation
      await supabase
        .from('transformations')
        .update({
          status: 'completed',
          output_image_url: outputUrl,
          processing_completed_at: new Date().toISOString(),
          processing_time_ms: processingTime ? Math.round(processingTime * 1000) : null,
          seed,
        })
        .eq('id', transformation.id);

      // Store in cache for future use
      if (transformation.cache_key) {
        await storeInCache({
          cacheKey: transformation.cache_key,
          outputUrl,
          originalImageHash: transformation.cache_key.split('|')[0] || '',
          prompt: transformation.prompt,
          transformationType: transformation.transformation_type,
          settings: {
            strength: transformation.strength,
            guidanceScale: transformation.guidance_scale,
            steps: transformation.num_inference_steps,
            width: transformation.width,
            height: transformation.height,
            seed,
          },
          userId: transformation.user_id,
        });
      }

      console.log(`Transformation ${transformation.id} completed`);
    } else if (status === 'FAILED') {
      await supabase
        .from('transformations')
        .update({
          status: 'failed',
          error_message: error || 'Unknown error',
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

// Verify this is a legitimate webhook (optional, depends on fal.ai signature)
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
