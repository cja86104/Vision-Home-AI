import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';
import { createAdminClient, deleteUserCompletely } from '@/lib/supabase/admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia' as Stripe.LatestApiVersion,
});

// =============================================================================
// DELETE - Delete User Account
// =============================================================================

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const profile = await getCurrentProfile();
    const supabase = createAdminClient();

    // Cancel Stripe subscription if exists
    if (profile?.stripe_subscription_id) {
      try {
        await stripe.subscriptions.cancel(profile.stripe_subscription_id);
      } catch (stripeError) {
        console.error('Failed to cancel Stripe subscription:', stripeError);
        // Continue with deletion even if Stripe fails
      }
    }

    // Delete Stripe customer if exists
    if (profile?.stripe_customer_id) {
      try {
        await stripe.customers.del(profile.stripe_customer_id);
      } catch (stripeError) {
        console.error('Failed to delete Stripe customer:', stripeError);
        // Continue with deletion even if Stripe fails
      }
    }

    // Get all project image paths for cleanup
    const { data: projects } = await supabase
      .from('projects')
      .select('original_image_path')
      .eq('user_id', user.id);

    // Get all transformation output paths for cleanup
    const { data: transformations } = await supabase
      .from('transformations')
      .select('output_image_path')
      .eq('user_id', user.id);

    // Delete storage files
    if (projects && projects.length > 0) {
      const paths = projects
        .map((p) => p.original_image_path)
        .filter(Boolean) as string[];
      
      if (paths.length > 0) {
        await supabase.storage.from('project-images').remove(paths);
      }
    }

    if (transformations && transformations.length > 0) {
      const paths = transformations
        .map((t) => t.output_image_path)
        .filter(Boolean) as string[];
      
      if (paths.length > 0) {
        await supabase.storage.from('transformations').remove(paths);
      }
    }

    // Delete user (cascade will handle related data)
    await deleteUserCompletely(user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Account deletion error:', error);
    return NextResponse.json(
      { error: 'Failed to delete account' },
      { status: 500 }
    );
  }
}
