import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// GET - List contractors
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const specialty = searchParams.get('specialty');
  const location = searchParams.get('location');
  const limit = parseInt(searchParams.get('limit') || '20');

  const supabase = await createServerClient();

  let query = supabase
    .from('contractors')
    .select(`
      id,
      user_id,
      name,
      company,
      specialty,
      rating,
      review_count,
      location,
      verified,
      licensed,
      insured,
      response_time,
      projects_completed,
      avatar_url,
      phone,
      email,
      website,
      created_at
    `)
    .eq('is_active', true)
    .order('rating', { ascending: false })
    .limit(limit);

  if (specialty && specialty !== 'all') {
    query = query.contains('specialty', [specialty]);
  }

  if (location) {
    query = query.ilike('location', `%${location}%`);
  }

  const { data: contractors, error } = await query;

  if (error) {
    console.error('Error fetching contractors:', error);
    return NextResponse.json({ error: 'Failed to fetch contractors' }, { status: 500 });
  }

  const formattedContractors = contractors?.map((c) => ({
    id: c.id,
    name: c.name,
    company: c.company,
    specialty: c.specialty || [],
    rating: c.rating || 0,
    reviewCount: c.review_count || 0,
    location: c.location,
    verified: c.verified || false,
    licensed: c.licensed || false,
    insured: c.insured || false,
    responseTime: c.response_time || 'Within 24 hours',
    projectsCompleted: c.projects_completed || 0,
    avatarUrl: c.avatar_url,
    phone: c.phone,
    email: c.email,
    website: c.website,
  })) || [];

  return NextResponse.json({ contractors: formattedContractors });
}
