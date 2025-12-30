import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';

// =============================================================================
// GET - Get billing history / invoices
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

  const supabase = await createServerClient();

  // Get invoices from database
  const { data: invoices, error } = await supabase
    .from('billing_history')
    .select(`
      id,
      amount,
      status,
      invoice_url,
      created_at
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(12);

  if (error) {
    console.error('Error fetching invoices:', error);
    // Return empty array instead of error for better UX
    return NextResponse.json({ invoices: [] });
  }

  const formattedInvoices = invoices?.map((invoice) => ({
    id: invoice.id,
    date: invoice.created_at,
    amount: invoice.amount / 100, // Convert from cents
    status: invoice.status,
    invoiceUrl: invoice.invoice_url,
  })) || [];

  return NextResponse.json({ invoices: formattedInvoices });
}
