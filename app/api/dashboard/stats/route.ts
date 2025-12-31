import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServerClient();
  const profile = await getCurrentProfile();

  // Get total projects count
  const { count: totalProjects } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Get total transformations count
  const { count: totalTransformations } = await supabase
    .from('transformations')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Get transformations this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count: transformationsThisMonth } = await supabase
    .from('transformations')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', startOfMonth.toISOString());

  // Calculate estimated savings (roughly $50-100 per mockup from contractors)
  const estimatedSavings = (totalTransformations || 0) * 75;

  // Get daily limit based on subscription tier
  const dailyLimit = profile?.subscription_tier === 'business' ? 200 : 50;

  // Get daily usage - use daily_transforms_used (correct column name)
  const dailyUsage = {
    used: profile?.daily_transforms_used || 0,
    limit: dailyLimit,
    resetsAt: getNextMidnight().toISOString(),
  };

  return NextResponse.json({
    totalProjects: totalProjects || 0,
    totalTransformations: totalTransformations || 0,
    transformationsThisMonth: transformationsThisMonth || 0,
    estimatedSavings,
    dailyUsage,
  });
}

function getNextMidnight(): Date {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}
