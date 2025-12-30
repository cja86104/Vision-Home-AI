import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';

// =============================================================================
// PATCH - Update notification preferences
// =============================================================================

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { transformations, tips, marketing } = body;

    const supabase = await createServerClient();

    const updates: Record<string, boolean | string> = {
      updated_at: new Date().toISOString(),
    };

    if (transformations !== undefined) {
      updates.email_transform_updates = Boolean(transformations);
    }

    if (tips !== undefined) {
      updates.email_tips = Boolean(tips);
    }

    if (marketing !== undefined) {
      updates.email_marketing = Boolean(marketing);
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      console.error('Error updating notifications:', error);
      return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update notifications error:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
