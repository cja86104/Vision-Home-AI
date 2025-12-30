import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - Get transformation status
// =============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const transformationId = params.id;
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
      style_presets (
        id,
        name,
        slug
      )
    `)
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (error || !transformation) {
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

// =============================================================================
// DELETE - Delete transformation
// =============================================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const transformationId = params.id;
  const supabase = await createServerClient();

  // Verify ownership
  const { data: transformation } = await supabase
    .from('transformations')
    .select('id, output_image_url')
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (!transformation) {
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  // Delete from database
  const { error } = await supabase
    .from('transformations')
    .delete()
    .eq('id', transformationId);

  if (error) {
    console.error('Error deleting transformation:', error);
    return NextResponse.json({ error: 'Failed to delete transformation' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
