<<<<<<< HEAD
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
=======
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';

// =============================================================================
// BROWSER CLIENT (SINGLETON) WITH PROPER DATABASE TYPING
// =============================================================================

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;
>>>>>>> dccf8fb320fb92697c12741ac812120be860cfb8

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
