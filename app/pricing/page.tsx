import Link from 'next/link';
import { Check, ArrowRight, Sparkles, Building2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

// =============================================================================
// PRICING DATA - TWO TIERS ONLY, NO FREE
// =============================================================================

const plans = [
  {
    name: 'Pro',
    price: '$29.99',
    period: '/month',
    description: 'Perfect for homeowners planning renovations',
    icon: Sparkles,
    popular: false,
    features: [
      '50 HD transformations per month',
      'All style presets included',
      'Siding, roofing, paint & more',
      'Deck & patio visualization',
      'Regional cost estimates',
      'Side-by-side comparisons',
      'Download full resolution images',
      'Save unlimited projects',
      'Email support',
    ],
    cta: 'Start with Pro',
    href: '/signup?plan=pro',
  },
  {
    name: 'Business',
    price: '$49.99',
    period: '/month',
    description: 'For contractors, realtors & designers',
    icon: Building2,
    popular: true,
    features: [
      '200 HD transformations per month',
      'Everything in Pro, plus:',
      'Max quality output (4K)',
      'Priority AI processing',
      'Remove watermarks for clients',
      'Bulk project management',
      'Custom branding on exports',
      'API access for integrations',
      'Dedicated support',
    ],
    cta: 'Start with Business',
    href: '/signup?plan=business',
  },
];

// =============================================================================
// PRICING PAGE
// =============================================================================

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container-wide flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">Vision Home AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-warm py-16 md:py-24">
          <div className="container-wide text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl">
              Simple, Honest Pricing
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Two plans. No hidden fees. No usage surprises. 
              Choose what fits your needs and start visualizing today.
            </p>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="py-16">
          <div className="container-wide">
            <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
              {plans.map((plan) => (
                <Card
                  key={plan.name}
                  className={`relative overflow-hidden ${
                    plan.popular 
                      ? 'border-2 border-primary shadow-lg' 
                      : 'border'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute right-4 top-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                        <Zap className="h-3 w-3" />
                        Most Popular
                      </span>
                    </div>
                  )}
                  
                  <CardHeader className="pb-4">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <plan.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <ul className="mb-8 space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="w-full"
                      size="lg"
                      variant={plan.popular ? 'default' : 'outline'}
                      asChild
                    >
                      <Link href={plan.href}>
                        {plan.cta}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Preview Note */}
            <div className="mx-auto mt-12 max-w-2xl rounded-xl border bg-muted/30 p-6 text-center">
              <h3 className="mb-2 font-semibold">Want to see it in action first?</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Upload your home photo and preview a watermarked transformation for free. 
                See exactly what you&apos;ll get before you subscribe.
              </p>
              <Button variant="outline" asChild>
                <Link href="/preview">Try Free Preview</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t bg-muted/30 py-16">
          <div className="container-wide">
            <h2 className="mb-12 text-center text-2xl font-bold">
              Frequently Asked Questions
            </h2>
            
            <div className="mx-auto grid max-w-3xl gap-6">
              {[
                {
                  q: 'Can I try before I buy?',
                  a: 'Yes! Upload your photo and see a watermarked, low-resolution preview of the transformation completely free. You see exactly what the AI will do with your home. When you\'re ready for the full HD version, subscribe.',
                },
                {
                  q: 'What counts as a transformation?',
                  a: 'Each time you generate a new AI visualization of your home counts as one transformation. You can adjust settings and regenerate as needed within your monthly limit.',
                },
                {
                  q: 'Can I cancel anytime?',
                  a: 'Absolutely. No contracts, no cancellation fees. Cancel anytime from your account settings and you\'ll retain access until the end of your billing period.',
                },
                {
                  q: 'What\'s the difference between Pro and Business?',
                  a: 'Business is designed for professionals who work with clients. You get more transformations, higher quality output, the ability to remove watermarks for client presentations, custom branding, and API access for integrations.',
                },
                {
                  q: 'What if I\'m not sure it will work for my home?',
                  a: 'That\'s exactly what the free preview is for. Upload your photo, see a watermarked version of the transformation, and decide if you like it before subscribing. You see exactly what you\'re getting.',
                },
                {
                  q: 'Do you offer refunds?',
                  a: 'No. That\'s why we offer the free watermarked preview - so you can see exactly what you\'re getting before you pay. Try the preview first, then subscribe when you\'re confident it works for you.',
                },
              ].map((faq, i) => (
                <div key={i} className="rounded-lg border bg-card p-6">
                  <h3 className="mb-2 font-semibold">{faq.q}</h3>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary py-16">
          <div className="container-wide text-center">
            <h2 className="mb-4 text-2xl font-bold text-primary-foreground md:text-3xl">
              Ready to Visualize Your Dream Home?
            </h2>
            <p className="mb-8 text-primary-foreground/80">
              Join thousands of homeowners and professionals using Vision Home AI
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/signup">
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container-wide flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Vision Home AI. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
