import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

// =============================================================================
// GET - Get current user profile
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

  return NextResponse.json({
    id: profile.id,
    email: user.email,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    subscriptionTier: profile.subscription_tier,
    subscriptionStatus: profile.subscription_status,
    notifications: {
      transformations: profile.email_transform_updates ?? true,
      tips: profile.email_tips ?? true,
      marketing: profile.email_marketing ?? false,
    },
    createdAt: profile.created_at,
  });
}

// =============================================================================
// PATCH - Update user profile
// =============================================================================

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { fullName, avatarUrl } = body;

    const supabase = await createServerClient();

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (fullName !== undefined) {
      updates.full_name = fullName.trim();
    }

    if (avatarUrl !== undefined) {
      updates.avatar_url = avatarUrl;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating profile:', error);
      return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }

    return NextResponse.json({
      id: profile.id,
      fullName: profile.full_name,
      avatarUrl: profile.avatar_url,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
