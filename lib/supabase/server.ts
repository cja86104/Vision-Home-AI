import { createServerClient as createSupabaseServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database';

// =============================================================================
// CREATE SERVER CLIENT WITH PROPER DATABASE TYPING
// =============================================================================

export async function createServerClient() {
  const cookieStore = await cookies();

  return createSupabaseServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2]);
            });
          } catch {
            // Ignore errors in read-only contexts (e.g., middleware)
          }
        },
      },
    }
  );
}

// =============================================================================
// GET CURRENT USER
// =============================================================================

export async function getCurrentUser() {
  const supabase = await createServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

// =============================================================================
// GET CURRENT SESSION
// =============================================================================

export async function getCurrentSession() {
  const supabase = await createServerClient();

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    return null;
  }

  return session;
}

// =============================================================================
// GET CURRENT PROFILE
// =============================================================================

export async function getCurrentProfile() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const supabase = await createServerClient();

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    return null;
  }

  return profile;
}

// =============================================================================
// REQUIRE AUTH
// =============================================================================

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  return user;
}

// =============================================================================
// REQUIRE SUBSCRIPTION
// =============================================================================

export async function requireSubscription(requiredTier?: 'pro' | 'business') {
  const profile = await getCurrentProfile();

  if (!profile) {
    throw new Error('Profile not found');
  }

  if (profile.subscription_status !== 'active') {
    throw new Error('Active subscription required');
  }

  if (requiredTier === 'business' && profile.subscription_tier !== 'business') {
    throw new Error('Business subscription required');
  }

  return profile;
}
