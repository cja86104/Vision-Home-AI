import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// =============================================================================
// GET - Get single project with transformations
// =============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId } = await params;
  const supabase = await createServerClient();

  // Get project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  // Get transformations
  const { data: transformations } = await supabase
    .from('transformations')
    .select(`
      id,
      transformation_type,
      status,
      input_image_url,
      output_image_url,
      estimated_cost,
      strength,
      custom_prompt,
      prompt,
      created_at,
      updated_at,
      style_preset_id
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  // Calculate total estimated cost
  const totalEstimatedCost = transformations?.reduce(
    (sum, t) => sum + (t.estimated_cost || 0),
    0
  );

  return NextResponse.json({
    ...project,
    transformations: transformations || [],
    total_estimated_cost: totalEstimatedCost,
  });
}

// =============================================================================
// PATCH - Update project
// =============================================================================

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId } = await params;

  try {
    const body = await request.json();
    const {
      name,
      status,
      propertyAddress,
      propertyCity,
      propertyState,
      propertyZip,
    } = body;

    const supabase = await createServerClient();

    // Verify ownership
    const { data: existing } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Build update object
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name.trim();
    if (status !== undefined) updates.status = status;
    if (propertyAddress !== undefined) updates.property_address = propertyAddress?.trim() || null;
    if (propertyCity !== undefined) updates.property_city = propertyCity?.trim() || null;
    if (propertyState !== undefined) updates.property_state = propertyState || null;
    if (propertyZip !== undefined) updates.property_zip = propertyZip?.trim() || null;
    updates.updated_at = new Date().toISOString();

    const { data: project, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', projectId)
      .select()
      .single();

    if (error) {
      console.error('Error updating project:', error);
      return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error('Update project error:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

// =============================================================================
// DELETE - Delete project
// =============================================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId } = await params;
  const supabase = await createServerClient();
  const adminClient = createAdminClient();

  // Verify ownership and get project
  const { data: project } = await supabase
    .from('projects')
    .select('id, original_image_path')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  // Get all transformations for this project to delete their images
  const { data: transformations } = await supabase
    .from('transformations')
    .select('id, output_image_url')
    .eq('project_id', projectId);

  // Delete transformation output images from storage
  if (transformations && transformations.length > 0) {
    const outputPaths = transformations
      .filter((t) => t.output_image_url)
      .map((t) => {
        try {
          const url = new URL(t.output_image_url);
          const pathMatch = url.pathname.match(/\/transformations\/(.+)/);
          return pathMatch ? pathMatch[1] : null;
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    if (outputPaths.length > 0) {
      await adminClient.storage
        .from('transformations')
        .remove(outputPaths as string[]);
    }
  }

  // Delete original image from storage
  if (project.original_image_path) {
    await adminClient.storage
      .from('project-images')
      .remove([project.original_image_path]);
  }

  // Delete transformations (cascade should handle this, but be explicit)
  await supabase
    .from('transformations')
    .delete()
    .eq('project_id', projectId);

  // Delete project
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
