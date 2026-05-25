<<<<<<< HEAD
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
=======
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// =============================================================================
// ADMIN CLIENT (Server-side only, bypasses RLS) WITH PROPER DATABASE TYPING
// =============================================================================

let adminClient: ReturnType<typeof createClient<Database>> | null = null;
>>>>>>> dccf8fb320fb92697c12741ac812120be860cfb8

// Admin client with service role - bypasses RLS
// Only use server-side for admin operations
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Missing Supabase admin environment variables");
  }

  return createSupabaseClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
