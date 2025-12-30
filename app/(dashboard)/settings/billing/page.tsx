pag'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Check,
  Zap,
  Crown,
  ArrowRight,
  Download,
  Calendar,
  AlertCircle,
  Loader2,
  ExternalLink,
  Receipt,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/ui/section-header';
import { toast } from '@/lib/hooks/use-toast';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { SUBSCRIPTION_TIERS } from '@/lib/constants';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface Subscription {
  tier: 'pro' | 'business';
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

interface Usage {
  transformationsUsed: number;
  transformationsLimit: number;
  storageUsedMB: number;
  storageLimitMB: number;
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  invoiceUrl?: string;
}

// =============================================================================
// BILLING PAGE
// =============================================================================

export default function BillingSettingsPage() {
  const [subscription, setSubscription] = React.useState<Subscription | null>(null);
  const [usage, setUsage] = React.useState<Usage | null>(null);
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUpgrading, setIsUpgrading] = React.useState(false);
  const [isCanceling, setIsCanceling] = React.useState(false);
  const [isManaging, setIsManaging] = React.useState(false);

  // =============================================================================
  // FETCH DATA
  // =============================================================================

  React.useEffect(() => {
    async function fetchBillingData() {
      setIsLoading(true);
      try {
        const [subRes, usageRes, invoicesRes] = await Promise.all([
          fetch('/api/billing/subscription'),
          fetch('/api/billing/usage'),
          fetch('/api/billing/invoices'),
        ]);

        if (subRes.ok) {
          const data = await subRes.json();
          setSubscription(data);
        }

        if (usageRes.ok) {
          const data = await usageRes.json();
          setUsage(data);
        }

        if (invoicesRes.ok) {
          const data = await invoicesRes.json();
          setInvoices(data.invoices || []);
        }
      } catch (error) {
        console.error('Failed to fetch billing data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBillingData();
  }, []);

  // =============================================================================
  // ACTIONS
  // =============================================================================

  const handleUpgrade = async (tier: 'pro' | 'business') => {
    setIsUpgrading(true);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      toast.error({ title: 'Failed to start checkout' });
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleManageBilling = async () => {
    setIsManaging(true);
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.portalUrl) {
          window.location.href = data.portalUrl;
        }
      } else {
        throw new Error('Failed to open billing portal');
      }
    } catch (error) {
      toast.error({ title: 'Failed to open billing portal' });
    } finally {
      setIsManaging(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You\'ll retain access until the end of your billing period.')) {
      return;
    }

    setIsCanceling(true);
    try {
      const res = await fetch('/api/billing/cancel', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSubscription(data.subscription);
        toast.success({
          title: 'Subscription canceled',
          description: 'You\'ll retain access until the end of your billing period',
        });
      } else {
        throw new Error('Failed to cancel subscription');
      }
    } catch (error) {
      toast.error({ title: 'Failed to cancel subscription' });
    } finally {
      setIsCanceling(false);
    }
  };

  // =============================================================================
  // RENDER
  // =============================================================================

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const currentTier = subscription?.tier || null;
  const transformationsPercent = usage
    ? Math.round((usage.transformationsUsed / usage.transformationsLimit) * 100)
    : 0;
  const storagePercent = usage
    ? Math.round((usage.storageUsedMB / usage.storageLimitMB) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Plans"
        description="Manage your subscription and view usage"
      />

      {/* Current Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subscription ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-full',
                    subscription.tier === 'business'
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30'
                      : 'bg-primary/10 text-primary'
                  )}>
                    {subscription.tier === 'business' ? (
                      <Crown className="h-6 w-6" />
                    ) : (
                      <Zap className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">
                      {SUBSCRIPTION_TIERS[subscription.tier].name} Plan
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(SUBSCRIPTION_TIERS[subscription.tier].price)}/month
                    </p>
                  </div>
                </div>
                <Badge
                  variant={subscription.status === 'active' ? 'default' : 'destructive'}
                >
                  {subscription.cancelAtPeriodEnd ? 'Cancels Soon' : subscription.status}
                </Badge>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Current Period</p>
                  <p className="font-medium">
                    {formatDate(subscription.currentPeriodStart)} - {formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Next Billing Date</p>
                  <p className="font-medium">
                    {subscription.cancelAtPeriodEnd
                      ? 'Subscription ends'
                      : formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
              </div>

              {subscription.cancelAtPeriodEnd && (
                <div className="flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3 text-sm text-amber-800 dark:text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>
                    Your subscription will end on {formatDate(subscription.currentPeriodEnd)}.
                    You can reactivate anytime before then.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={handleManageBilling} disabled={isManaging}>
                  {isManaging ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="mr-2 h-4 w-4" />
                  )}
                  Manage Billing
                </Button>
                {subscription.tier === 'pro' && !subscription.cancelAtPeriodEnd && (
                  <Button onClick={() => handleUpgrade('business')} disabled={isUpgrading}>
                    {isUpgrading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Crown className="mr-2 h-4 w-4" />
                    )}
                    Upgrade to Business
                  </Button>
                )}
                {!subscription.cancelAtPeriodEnd && (
                  <Button
                    variant="ghost"
                    onClick={handleCancelSubscription}
                    disabled={isCanceling}
                    className="text-muted-foreground"
                  >
                    {isCanceling ? 'Canceling...' : 'Cancel Subscription'}
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-4">No active subscription</p>
              <Button onClick={() => handleUpgrade('pro')}>
                <Zap className="mr-2 h-4 w-4" />
                Subscribe Now
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage */}
      {usage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Current Usage
            </CardTitle>
            <CardDescription>
              Usage resets at the start of each billing period
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Transformations</span>
                <span className="font-medium">
                  {usage.transformationsUsed} / {usage.transformationsLimit}
                </span>
              </div>
              <Progress
                value={transformationsPercent}
                className={cn(transformationsPercent > 90 && '[&>div]:bg-amber-500')}
              />
              {transformationsPercent > 90 && (
                <p className="text-xs text-amber-600">
                  You're approaching your monthly limit
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Storage</span>
                <span className="font-medium">
                  {(usage.storageUsedMB / 1024).toFixed(1)} GB / {(usage.storageLimitMB / 1024).toFixed(0)} GB
                </span>
              </div>
              <Progress value={storagePercent} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Plans Comparison */}
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(SUBSCRIPTION_TIERS).map(([tierId, tier]) => {
          const isCurrentPlan = currentTier === tierId;
          const isBusiness = tierId === 'business';

          return (
            <Card
              key={tierId}
              className={cn(
                'relative overflow-hidden',
                isCurrentPlan && 'border-primary ring-2 ring-primary',
                isBusiness && 'bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/20'
              )}
            >
              {isCurrentPlan && (
                <div className="absolute top-4 right-4">
                  <Badge>Current Plan</Badge>
                </div>
              )}
              <CardHeader>
                <div className="flex items-center gap-2">
                  {isBusiness ? (
                    <Crown className="h-5 w-5 text-amber-500" />
                  ) : (
                    <Zap className="h-5 w-5 text-primary" />
                  )}
                  <CardTitle>{tier.name}</CardTitle>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{formatCurrency(tier.price)}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <CardDescription>
                  {tier.transformsPerMonth} transformations/month
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {!isCurrentPlan && (
                  <Button
                    className="w-full mt-6"
                    variant={isBusiness ? 'default' : 'outline'}
                    onClick={() => handleUpgrade(tierId as 'pro' | 'business')}
                    disabled={isUpgrading}
                  >
                    {isUpgrading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : currentTier && tierId === 'pro' ? (
                      'Downgrade'
                    ) : (
                      <>
                        {isBusiness ? 'Upgrade' : 'Subscribe'}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Billing History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length > 0 ? (
            <div className="space-y-2">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{formatDate(invoice.date)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(invoice.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        invoice.status === 'paid'
                          ? 'default'
                          : invoice.status === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {invoice.status}
                    </Badge>
                    {invoice.invoiceUrl && (
                      <Button variant="ghost" size="icon" asChild>
                        <a href={invoice.invoiceUrl} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              No billing history yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
