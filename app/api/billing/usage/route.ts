import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

// =============================================================================
// GET - Get current subscription
// =============================================================================

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  // If no active subscription
  if (!profile.subscription_status || profile.subscription_status === 'canceled') {
    return NextResponse.json(null);
  }

  return NextResponse.json({
    tier: profile.subscription_tier,
    status: profile.subscription_status,
    currentPeriodStart: profile.subscription_period_start,
    currentPeriodEnd: profile.subscription_period_end,
    cancelAtPeriodEnd: profile.cancel_at_period_end || false,
    stripeCustomerId: profile.stripe_customer_id,
    stripeSubscriptionId: profile.stripe_subscription_id,
  });
}
