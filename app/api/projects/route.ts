import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - List user's projects
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '20');
  const offset = parseInt(searchParams.get('offset') || '0');

  const supabase = await createServerClient();

  let query = supabase
    .from('projects')
    .select(`
      id,
      name,
      original_image_url,
      status,
      property_address,
      property_city,
      property_state,
      property_zip,
      created_at,
      updated_at
    `, { count: 'exact' })
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  const { data: projects, error, count } = await query;

  if (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }

  // Get transformation counts for each project
  const projectIds = projects?.map((p) => p.id) || [];
  
  let transformationCounts: Record<string, number> = {};
  let costEstimates: Record<string, number> = {};

  if (projectIds.length > 0) {
    const { data: transformations } = await supabase
      .from('transformations')
      .select('project_id, estimated_cost')
      .in('project_id', projectIds);

    if (transformations) {
      transformations.forEach((t) => {
        transformationCounts[t.project_id] = (transformationCounts[t.project_id] || 0) + 1;
        if (t.estimated_cost) {
          costEstimates[t.project_id] = (costEstimates[t.project_id] || 0) + t.estimated_cost;
        }
      });
    }
  }

  // Enrich projects with counts
  const enrichedProjects = projects?.map((project) => ({
    ...project,
    transformation_count: transformationCounts[project.id] || 0,
    total_estimated_cost: costEstimates[project.id] || 0,
  }));

  return NextResponse.json({
    projects: enrichedProjects,
    total: count || 0,
    limit,
    offset,
  });
}

// =============================================================================
// POST - Create new project
// =============================================================================

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      originalImageUrl,
      originalImagePath,
      propertyAddress,
      propertyCity,
      propertyState,
      propertyZip,
    } = body;

    if (!name || !originalImageUrl) {
      return NextResponse.json(
        { error: 'Name and original image URL are required' },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: name.trim(),
        original_image_url: originalImageUrl,
        original_image_path: originalImagePath || null,
        property_address: propertyAddress?.trim() || null,
        property_city: propertyCity?.trim() || null,
        property_state: propertyState || null,
        property_zip: propertyZip?.trim() || null,
        status: 'active',
      })
      .select('id, name, original_image_url, status, created_at')
      .single();

    if (error) {
      console.error('Error creating project:', error);
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
