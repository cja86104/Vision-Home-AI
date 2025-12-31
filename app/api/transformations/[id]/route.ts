import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - Get single transformation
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
      project_id,
      transformation_type,
      status,
      input_image_url,
      output_image_url,
      prompt,
      custom_prompt,
      strength,
      estimated_cost,
      error_message,
      season,
      time_of_day,
      from_cache,
      style_preset_id,
      created_at,
      updated_at
    `)
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (error) {
    console.error('Error fetching transformation:', error);
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  if (!transformation) {
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  return NextResponse.json(transformation);
}

// =============================================================================
// PUT - Update transformation
// =============================================================================

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: transformationId } = await params;
  const supabase = await createServerClient();

  // Verify ownership
  const { data: existing } = await supabase
    .from('transformations')
    .select('id')
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: 'Transformation not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const allowedFields = ['status', 'output_image_url', 'estimated_cost', 'error_message'];
    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    updates.updated_at = new Date().toISOString();

    const { data: transformation, error } = await supabase
      .from('transformations')
      .update(updates)
      .eq('id', transformationId)
      .select()
      .single();

    if (error) {
      console.error('Error updating transformation:', error);
      return NextResponse.json({ error: 'Failed to update transformation' }, { status: 500 });
    }

    return NextResponse.json(transformation);
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

// =============================================================================
// DELETE - Delete transformation
// =============================================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: transformationId } = await params;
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
