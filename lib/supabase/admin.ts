import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// =============================================================================
// ADMIN CLIENT (SERVICE ROLE)
// =============================================================================

let adminClient: ReturnType<typeof createClient<Database>> | null = null;

export function createAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables');
  }

  adminClient = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get user by ID (admin only)
 */
export async function getUserById(userId: string) {
  const admin = createAdminClient();
  
  const { data, error } = await admin.auth.admin.getUserById(userId);
  
  if (error) {
    console.error('Failed to get user:', error);
    return null;
  }
  
  return data.user;
}

/**
 * Delete user and all associated data (admin only)
 */
export async function deleteUserCompletely(userId: string) {
  const admin = createAdminClient();

  // Delete from profiles (cascade will handle related data)
  await admin.from('profiles').delete().eq('id', userId);

  // Delete auth user
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    console.error('Failed to delete user:', error);
    throw error;
  }

  return true;
}

/**
 * Update user metadata (admin only)
 */
export async function updateUserMetadata(userId: string, metadata: Record<string, unknown>) {
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.updateUserById(userId, {
    user_metadata: metadata,
  });

  if (error) {
    console.error('Failed to update user metadata:', error);
    throw error;
  }

  return data.user;
}

/**
 * Reset daily transform counts (called by cron job)
 */
export async function resetDailyTransformCounts() {
  const admin = createAdminClient();

  const { error } = await admin
    .from('profiles')
    .update({ daily_transform_count: 0 })
    .gt('daily_transform_count', 0);

  if (error) {
    console.error('Failed to reset daily counts:', error);
    throw error;
  }

  return true;
}

/**
 * Clean up expired transformation cache entries
 */
export async function cleanupExpiredCache(maxAgeDays: number = 30) {
  const admin = createAdminClient();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - maxAgeDays);

  const { error } = await admin
    .from('transformation_cache')
    .delete()
    .lt('created_at', cutoffDate.toISOString());

  if (error) {
    console.error('Failed to cleanup cache:', error);
    throw error;
  }

  return true;
}
