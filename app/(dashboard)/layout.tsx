import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceProvider } from "@/lib/workspace-context";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user profile
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fetch subscription - if missing, we'll use a default
  const { data: subscription } = await (supabase as any)
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .single();

  // Default subscription for open source (everyone has full access)
  const defaultSubscription = {
    id: "default",
    user_id: user.id,
    stripe_customer_id: null,
    stripe_subscription_id: null,
    stripe_price_id: null,
    status: "active" as const,
    plan: "lifetime" as const,
    current_period_start: new Date().toISOString(),
    current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    cancel_at_period_end: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <WorkspaceProvider>
      <AppShell
        user={user}
        profile={profile}
        subscription={subscription || defaultSubscription}
      >
        {children}
      </AppShell>
    </WorkspaceProvider>
  );
}
