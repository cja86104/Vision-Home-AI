import { NextResponse } from 'next/server';
import { getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  // Check if daily usage needs reset
  const now = new Date();
  const resetAt = new Date(profile.daily_reset_at);
  const hoursSinceReset = (now.getTime() - resetAt.getTime()) / (1000 * 60 * 60);
  const dailyUsed = hoursSinceReset >= 24 ? 0 : profile.daily_transforms_used;

  return NextResponse.json({
    id: user.id,
    email: user.email,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    subscriptionTier: profile.subscription_tier,
    usage: {
      daily: {
        used: dailyUsed,
        limit: profile.daily_transform_limit,
        remaining: Math.max(0, profile.daily_transform_limit - dailyUsed),
        resetsAt: hoursSinceReset >= 24 
          ? new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
          : new Date(resetAt.getTime() + 24 * 60 * 60 * 1000).toISOString(),
      },
    },
    createdAt: profile.created_at,
  });
}
