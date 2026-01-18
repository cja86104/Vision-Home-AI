import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// =============================================================================
// ADMIN CLIENT (Server-side only, bypasses RLS) WITH PROPER DATABASE TYPING
// =============================================================================

let adminClient: ReturnType<typeof createClient<Database>> | null = null;

export function createAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase admin credentials');
  }

  adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}

// =============================================================================
// ADMIN OPERATIONS
// =============================================================================

/**
 * Get user by ID (admin access)
 */
export async function getProfileById(userId: string) {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Failed to get profile:', error);
    return null;
  }

  return data;
}

/**
 * Update user profile (admin access)
 */
export async function updateProfile(
  userId: string,
  updates: Partial<Database['public']['Tables']['profiles']['Update']>
) {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Failed to update profile:', error);
    throw error;
  }

  return data;
}

/**
 * Reset daily transform counts (called by cron job)
 * Uses correct column name: daily_transforms_used
 */
export async function resetDailyTransformCounts() {
  const admin = createAdminClient();

  const { error } = await admin
    .from('profiles')
    .update({ 
      daily_transforms_used: 0,
      daily_reset_at: new Date().toISOString(),
    })
    .gt('daily_transforms_used', 0);

  if (error) {
    console.error('Failed to reset daily counts:', error);
    throw error;
  }

  return true;
}

/**
 * Clean up expired transformation cache entries
 */
export async function cleanupExpiredCache() {
  const admin = createAdminClient();

  // Delete cache entries older than 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { error } = await admin
    .from('transformation_cache')
    .delete()
    .lt('created_at', thirtyDaysAgo.toISOString());

  if (error) {
    console.error('Failed to cleanup cache:', error);
    throw error;
  }

  return true;
}

/**
 * Update transformation status (admin/service access)
 */
export async function updateTransformationStatus(
  transformationId: string,
  status: 'pending' | 'processing' | 'completed' | 'failed',
  outputUrl?: string,
  errorMessage?: string
) {
  const admin = createAdminClient();

  const updates: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (outputUrl) {
    updates.output_image_url = outputUrl;
    updates.processing_completed_at = new Date().toISOString();
  }

  if (errorMessage) {
    updates.error_message = errorMessage;
  }

  const { data, error } = await admin
    .from('transformations')
    .update(updates)
    .eq('id', transformationId)
    .select()
    .single();

  if (error) {
    console.error('Failed to update transformation:', error);
    throw error;
  }

  return data;
}

/**
 * Delete user completely (admin access)
 * This deletes the user from auth.users which cascades to profiles
 */
export async function deleteUserCompletely(userId: string): Promise<void> {
  const admin = createAdminClient();

  // First delete from profiles (cascades to projects, transformations, etc.)
  const { error: profileError } = await admin
    .from('profiles')
    .delete()
    .eq('id', userId);

  if (profileError) {
    console.error('Failed to delete profile:', profileError);
    throw profileError;
  }

  // Then delete from auth.users using admin auth API
  const { error: authError } = await admin.auth.admin.deleteUser(userId);

  if (authError) {
    console.error('Failed to delete auth user:', authError);
    throw authError;
  }
}
