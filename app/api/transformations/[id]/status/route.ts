import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - Get transformation status
// =============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: transformationId } = await params;
  const supabase = await createServerClient();

  const { data: transformation, error } = await supabase
    .from('transformations')
    .select(`
      id,
      status,
      output_image_url,
      error_message,
      estimated_cost,
      transformation_type,
      created_at,
      updated_at,
      style_preset_id,
      style_presets (
        id,
        name,
        slug
      )
    `)
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (error) {
    console.error('Error fetching transformation status:', error);
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  if (!transformation) {
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: transformation.id,
    status: transformation.status,
    outputUrl: transformation.output_image_url,
    error: transformation.error_message,
    estimatedCost: transformation.estimated_cost,
    transformationType: transformation.transformation_type,
    stylePreset: transformation.style_presets,
    createdAt: transformation.created_at,
    updatedAt: transformation.updated_at,
  });
}
