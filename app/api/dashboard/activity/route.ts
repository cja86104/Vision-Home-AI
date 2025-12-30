import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

interface ActivityItem {
  id: string;
  type: 'transformation' | 'project' | 'estimate';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '10');

  const supabase = await createServerClient();

  // Get recent transformations
  const { data: transformations } = await supabase
    .from('transformations')
    .select(`
      id,
      transformation_type,
      status,
      created_at,
      projects!inner(name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  // Get recent projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  // Combine and sort activities
  const activities: ActivityItem[] = [];

  // Add transformation activities
  transformations?.forEach((t) => {
    const typeIcons: Record<string, string> = {
      siding: '🏠',
      roofing: '🏗️',
      windows: '🪟',
      doors: '🚪',
      paint: '🎨',
      deck: '🪵',
      patio: '🧱',
      pool: '🏊',
      landscaping: '🌳',
      kitchen: '🍽️',
      bathroom: '🚿',
    };

    const statusLabels: Record<string, string> = {
      pending: 'started',
      processing: 'is processing',
      completed: 'completed',
      failed: 'failed',
    };

    activities.push({
      id: `t-${t.id}`,
      type: 'transformation',
      title: `${t.transformation_type.replace('_', ' ')} transformation ${statusLabels[t.status] || t.status}`,
      description: (t.projects as { name: string })?.name || 'Unknown project',
      timestamp: t.created_at,
      icon: typeIcons[t.transformation_type] || '✨',
    });
  });

  // Add project activities
  projects?.forEach((p) => {
    activities.push({
      id: `p-${p.id}`,
      type: 'project',
      title: 'New project created',
      description: p.name,
      timestamp: p.created_at,
      icon: '📁',
    });
  });

  // Sort by timestamp
  activities.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Limit results
  const limitedActivities = activities.slice(0, limit);

  return NextResponse.json({
    activities: limitedActivities,
  });
}
