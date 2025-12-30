import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - List quote requests for current user
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServerClient();

  const { data: requests, error } = await supabase
    .from('quote_requests')
    .select(`
      id,
      project_id,
      contractor_id,
      status,
      message,
      quoted_amount,
      contractor_message,
      transformation_types,
      created_at,
      updated_at,
      projects (
        id,
        name
      ),
      contractors (
        id,
        name,
        company
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching quote requests:', error);
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
  }

  const formattedRequests = requests?.map((r) => ({
    id: r.id,
    projectId: r.project_id,
    projectName: r.projects?.name || 'Unknown Project',
    contractorId: r.contractor_id,
    contractorName: r.contractors?.name || r.contractors?.company || 'Unknown Contractor',
    status: r.status,
    message: r.message,
    quotedAmount: r.quoted_amount,
    contractorMessage: r.contractor_message,
    transformationTypes: r.transformation_types || [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  })) || [];

  return NextResponse.json({ requests: formattedRequests });
}

// =============================================================================
// POST - Create new quote request
// =============================================================================

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { contractorId, projectId, message } = body;

    if (!contractorId || !projectId) {
      return NextResponse.json(
        { error: 'Contractor ID and Project ID are required' },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    // Verify project ownership
    const { data: project } = await supabase
      .from('projects')
      .select('id, name')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Get project transformations to include types
    const { data: transformations } = await supabase
      .from('transformations')
      .select('transformation_type')
      .eq('project_id', projectId);

    const transformationTypes = [...new Set(transformations?.map((t) => t.transformation_type) || [])];

    // Check for existing pending request
    const { data: existing } = await supabase
      .from('quote_requests')
      .select('id')
      .eq('user_id', user.id)
      .eq('contractor_id', contractorId)
      .eq('project_id', projectId)
      .in('status', ['pending', 'viewed'])
      .single();

    if (existing) {
      return NextResponse.json(
        { error: 'You already have a pending request with this contractor for this project' },
        { status: 409 }
      );
    }

    // Get contractor info
    const { data: contractor } = await supabase
      .from('contractors')
      .select('id, name, company')
      .eq('id', contractorId)
      .single();

    if (!contractor) {
      return NextResponse.json({ error: 'Contractor not found' }, { status: 404 });
    }

    // Create quote request
    const { data: quoteRequest, error: insertError } = await supabase
      .from('quote_requests')
      .insert({
        user_id: user.id,
        contractor_id: contractorId,
        project_id: projectId,
        message,
        transformation_types: transformationTypes,
        status: 'pending',
      })
      .select()
      .single();

    if (insertError || !quoteRequest) {
      console.error('Error creating quote request:', insertError);
      return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
    }

    return NextResponse.json({
      request: {
        id: quoteRequest.id,
        projectId: quoteRequest.project_id,
        projectName: project.name,
        contractorId: quoteRequest.contractor_id,
        contractorName: contractor.name || contractor.company,
        status: quoteRequest.status,
        message: quoteRequest.message,
        transformationTypes,
        createdAt: quoteRequest.created_at,
      },
    });
  } catch (error) {
    console.error('Quote request error:', error);
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }
}
