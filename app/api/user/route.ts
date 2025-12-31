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

  // Get daily limit based on subscription tier
  const dailyLimit = profile.subscription_tier === 'business' ? 200 : 
                     profile.subscription_tier === 'enterprise' ? 500 : 50;

  // Check if daily usage needs reset (use daily_reset_at if available, otherwise calculate)
  const now = new Date();
  const resetAt = profile.daily_reset_at ? new Date(profile.daily_reset_at) : new Date(now.setHours(0, 0, 0, 0));
  const hoursSinceReset = (now.getTime() - resetAt.getTime()) / (1000 * 60 * 60);
  
  // Reset count if more than 24 hours since last reset
  const dailyUsed = hoursSinceReset >= 24 ? 0 : (profile.daily_transforms_used || 0);

  // Calculate next reset time
  const nextReset = new Date(resetAt.getTime() + 24 * 60 * 60 * 1000);

  return NextResponse.json({
    id: user.id,
    email: user.email,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    subscriptionTier: profile.subscription_tier,
    subscriptionStatus: profile.subscription_status,
    usage: {
      daily: {
        used: dailyUsed,
        limit: dailyLimit,
        remaining: Math.max(0, dailyLimit - dailyUsed),
        resetsAt: nextReset.toISOString(),
      },
      total: profile.total_transforms || 0,
    },
    createdAt: profile.created_at,
  });
}
