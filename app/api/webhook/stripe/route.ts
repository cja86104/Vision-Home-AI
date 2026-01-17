import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia' as Stripe.LatestApiVersion,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// =============================================================================
// POST - Handle Stripe Webhook Events
// =============================================================================

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      // =======================================================================
      // CHECKOUT COMPLETED
      // =======================================================================
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const tier = session.metadata?.tier;

        if (!userId || !tier) {
          console.error('Missing metadata in checkout session');
          break;
        }

        // Get subscription details
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        await supabase.from('profiles').update({
          stripe_subscription_id: subscription.id,
          subscription_tier: tier,
          subscription_status: 'active',
          subscription_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          subscription_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: false,
          updated_at: new Date().toISOString(),
        }).eq('id', userId);

        console.log(`Subscription activated for user ${userId}`);
        break;
      }

      // =======================================================================
      // SUBSCRIPTION UPDATED
      // =======================================================================
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        // Get user by stripe customer ID
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (!profile) {
          console.error('Profile not found for customer:', customerId);
          break;
        }

        // Determine tier from price
        const priceId = subscription.items.data[0]?.price.id;
        let tier = 'pro';
        if (priceId === process.env.STRIPE_BUSINESS_PRICE_ID) {
          tier = 'business';
        }

        await supabase.from('profiles').update({
          subscription_tier: tier,
          subscription_status: subscription.status === 'active' ? 'active' : subscription.status,
          subscription_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          subscription_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: subscription.cancel_at_period_end,
          updated_at: new Date().toISOString(),
        }).eq('id', profile.id);

        console.log(`Subscription updated for user ${profile.id}`);
        break;
      }

      // =======================================================================
      // SUBSCRIPTION DELETED (CANCELED)
      // =======================================================================
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (!profile) {
          console.error('Profile not found for customer:', customerId);
          break;
        }

        await supabase.from('profiles').update({
          subscription_status: 'canceled',
          stripe_subscription_id: null,
          cancel_at_period_end: false,
          updated_at: new Date().toISOString(),
        }).eq('id', profile.id);

        console.log(`Subscription canceled for user ${profile.id}`);
        break;
      }

      // =======================================================================
      // INVOICE PAID
      // =======================================================================
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (!profile) {
          console.error('Profile not found for customer:', customerId);
          break;
        }

        // Record billing history
        await supabase.from('billing_history').insert({
          user_id: profile.id,
          stripe_invoice_id: invoice.id,
          stripe_payment_intent_id: invoice.payment_intent as string,
          amount: invoice.amount_paid,
          currency: invoice.currency,
          status: 'paid',
          description: invoice.lines.data[0]?.description || 'Subscription payment',
          invoice_url: invoice.hosted_invoice_url,
          receipt_url: invoice.invoice_pdf,
          period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
          period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
        });

        // FIXED: Reset daily transform count on new billing period
        // Using correct column name: daily_transforms_used
        await supabase.from('profiles').update({
          daily_transforms_used: 0,
          daily_reset_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }).eq('id', profile.id);

        console.log(`Invoice paid for user ${profile.id}`);
        break;
      }

      // =======================================================================
      // INVOICE PAYMENT FAILED
      // =======================================================================
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (!profile) {
          console.error('Profile not found for customer:', customerId);
          break;
        }

        // Update status to past_due
        await supabase.from('profiles').update({
          subscription_status: 'past_due',
          updated_at: new Date().toISOString(),
        }).eq('id', profile.id);

        // Record failed payment
        await supabase.from('billing_history').insert({
          user_id: profile.id,
          stripe_invoice_id: invoice.id,
          amount: invoice.amount_due,
          currency: invoice.currency,
          status: 'failed',
          description: 'Payment failed',
        });

        console.log(`Payment failed for user ${profile.id}`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
