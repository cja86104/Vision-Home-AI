'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  ChevronRight,
  MessageCircle,
  Mail,
  BookOpen,
  Wand2,
  Palette,
  CreditCard,
  Settings,
  HelpCircle,
  ExternalLink,
  Zap,
  Shield,
  Users,
  FileQuestion,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/section-header';
import { cn } from '@/lib/utils';

// =============================================================================
// FAQ DATA
// =============================================================================

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FAQItem[] = [
  // Getting Started
  {
    id: 'gs-1',
    question: 'How do I create my first project?',
    answer: 'To create your first project, click the "New Project" button on your dashboard or navigate to Projects > New Project. Upload a clear, front-facing photo of your home, give your project a name, and optionally add the property address for more accurate cost estimates. Once created, you can start applying transformations immediately.',
    category: 'getting_started',
  },
  {
    id: 'gs-2',
    question: 'What types of photos work best?',
    answer: 'For best results, use photos that are: (1) Well-lit, preferably taken during daylight hours, (2) Front-facing, showing the main facade of your home, (3) High resolution (at least 1024x1024 pixels), (4) Free of obstructions like cars, people, or large trees blocking the view. Avoid photos taken at extreme angles or in poor lighting conditions.',
    category: 'getting_started',
  },
  {
    id: 'gs-3',
    question: 'Can I use photos from real estate listings?',
    answer: 'Yes, you can use photos from real estate listings as long as you have the right to use them. For best results, ensure the photo is high quality and shows a clear view of the exterior. Note that heavily edited or HDR photos may produce less accurate transformations.',
    category: 'getting_started',
  },
  // Transformations
  {
    id: 'tr-1',
    question: 'How long does a transformation take?',
    answer: 'Most transformations complete within 30-60 seconds. Complex transformations or high-resolution images may take up to 2 minutes. If a transformation takes longer than 5 minutes, it may have encountered an error - try again or contact support.',
    category: 'transformations',
  },
  {
    id: 'tr-2',
    question: 'What transformation types are available?',
    answer: 'We offer transformations across four main categories: (1) Exterior - siding, roofing, windows, doors, paint, trim, gutters; (2) Outdoor Living - decks, patios, pergolas, pools, outdoor kitchens, fire pits, fencing; (3) Landscaping - lawn, plants, trees, hardscape, lighting, irrigation, driveways; (4) Interior - living room, kitchen, bathroom, bedroom, flooring, paint.',
    category: 'transformations',
  },
  {
    id: 'tr-3',
    question: 'Can I stack multiple transformations?',
    answer: 'Yes! Project stacking allows you to layer multiple transformations to visualize a complete renovation. Each transformation builds on the previous one, so you can see how new siding looks with a new roof, new landscaping, and more. Use the Cost Estimator\'s "Project Stack" mode to plan and budget your full renovation.',
    category: 'transformations',
  },
  {
    id: 'tr-4',
    question: 'What is transformation strength?',
    answer: 'Transformation strength controls how dramatically the AI changes your image. Lower values (30-50%) produce subtle, realistic changes that blend naturally. Higher values (70-95%) create more dramatic transformations. We recommend starting at 75% and adjusting based on your preferences.',
    category: 'transformations',
  },
  {
    id: 'tr-5',
    question: 'Can I see my home in different seasons?',
    answer: 'Yes! For landscaping and outdoor transformations, you can select a season (Spring, Summer, Fall, Winter) and time of day to visualize how your yard will look throughout the year. This is especially useful for seeing how plants will mature and how outdoor lighting will appear.',
    category: 'transformations',
  },
  // Billing & Plans
  {
    id: 'bp-1',
    question: 'What\'s included in each plan?',
    answer: 'Pro Plan ($29.99/mo): 50 transformations/month, all transformation types, HD quality output, cost estimates, side-by-side comparisons, unlimited projects, email support. Business Plan ($49.99/mo): 200 transformations/month, 4K quality output, priority processing, project stacking & timeline, contractor RFQ generator, custom branding, API access, dedicated support.',
    category: 'billing',
  },
  {
    id: 'bp-2',
    question: 'How do I upgrade or downgrade my plan?',
    answer: 'Go to Settings > Billing to manage your subscription. You can upgrade at any time and the new features will be available immediately. When downgrading, your current plan remains active until the end of the billing period, then switches to the new plan.',
    category: 'billing',
  },
  {
    id: 'bp-3',
    question: 'What happens if I run out of transformations?',
    answer: 'If you reach your monthly transformation limit, you can either wait for your limit to reset at the start of your next billing cycle, or upgrade to a higher plan for more transformations. Your projects and previous transformations remain accessible regardless of your usage.',
    category: 'billing',
  },
  {
    id: 'bp-4',
    question: 'Do you offer refunds?',
    answer: 'We offer a 14-day money-back guarantee for new subscribers. If you\'re not satisfied with the service, contact support within 14 days of your first payment for a full refund. After 14 days, we don\'t offer refunds but you can cancel anytime to prevent future charges.',
    category: 'billing',
  },
  // Technical
  {
    id: 'tc-1',
    question: 'What image formats are supported?',
    answer: 'We support JPEG, PNG, and WebP image formats. Images should be at least 512x512 pixels for basic transformations, with 1024x1024 or higher recommended for best results. Maximum file size is 10MB.',
    category: 'technical',
  },
  {
    id: 'tc-2',
    question: 'How accurate are the cost estimates?',
    answer: 'Our cost estimates are based on regional averages from industry data and are intended for planning purposes. Actual costs can vary by 15-30% depending on specific materials chosen, contractor rates, site conditions, permits required, and current market conditions. Always get multiple quotes from licensed contractors.',
    category: 'technical',
  },
  {
    id: 'tc-3',
    question: 'Is my data secure?',
    answer: 'Yes, we take security seriously. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Images are stored securely and only accessible to you. We never sell your data or use your images for training without explicit consent. You can delete your data at any time from Settings > Account.',
    category: 'technical',
  },
  {
    id: 'tc-4',
    question: 'Can I download my transformations?',
    answer: 'Yes, all transformations can be downloaded in full resolution. Pro users get HD quality (1024px), Business users get 4K quality (up to 1536px). Downloaded images are watermark-free and yours to use for personal planning, sharing with contractors, or any other purpose.',
    category: 'technical',
  },
];

const CATEGORIES = [
  { id: 'getting_started', name: 'Getting Started', icon: Zap },
  { id: 'transformations', name: 'Transformations', icon: Wand2 },
  { id: 'billing', name: 'Billing & Plans', icon: CreditCard },
  { id: 'technical', name: 'Technical', icon: Settings },
];

// =============================================================================
// HELP PAGE
// =============================================================================

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

  // Filter FAQs
  const filteredFAQs = React.useMemo(() => {
    let results = FAQ_DATA;

    if (selectedCategory) {
      results = results.filter((faq) => faq.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (faq) =>
          faq.question.toLowerCase().includes(query) ||
          faq.answer.toLowerCase().includes(query)
      );
    }

    return results;
  }, [searchQuery, selectedCategory]);

  // Group by category
  const groupedFAQs = React.useMemo(() => {
    return filteredFAQs.reduce((acc, faq) => {
      if (!acc[faq.category]) acc[faq.category] = [];
      acc[faq.category].push(faq);
      return acc;
    }, {} as Record<string, FAQItem[]>);
  }, [filteredFAQs]);

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Help Center"
        description="Find answers to common questions and get support"
      />

      {/* Search */}
      <div className="max-w-xl mx-auto">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search for answers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/projects/new">
          <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Wand2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Start Transformation</h3>
                <p className="text-sm text-muted-foreground">Create a new project</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/styles">
          <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-600 dark:bg-pink-900/30">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Browse Styles</h3>
                <p className="text-sm text-muted-foreground">Explore design presets</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/settings/billing">
          <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Manage Subscription</h3>
                <p className="text-sm text-muted-foreground">Billing & plans</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/settings">
          <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-900/30">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Account Settings</h3>
                <p className="text-sm text-muted-foreground">Manage your account</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Main Content */}
      <div className="grid gap-8 lg:grid-cols-4">
        {/* Sidebar - Categories */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <button
                onClick={() => setSelectedCategory(null)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                  !selectedCategory
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted'
                )}
              >
                <HelpCircle className="h-4 w-4" />
                All Topics
              </button>
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const count = FAQ_DATA.filter((f) => f.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                      selectedCategory === cat.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {cat.name}
                    </span>
                    <span className="text-xs opacity-70">{count}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* FAQ List */}
        <div className="lg:col-span-3 space-y-6">
          {Object.keys(groupedFAQs).length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Try adjusting your search or browse all categories
                </p>
                <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}>
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            CATEGORIES.map((cat) => {
              const faqs = groupedFAQs[cat.id];
              if (!faqs || faqs.length === 0) return null;

              const Icon = cat.icon;

              return (
                <div key={cat.id}>
                  <div className="flex items-center gap-2 mb-4">
                    <Icon className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">{cat.name}</h2>
                  </div>
                  <Card>
                    <CardContent className="p-0 divide-y">
                      {faqs.map((faq) => (
                        <div key={faq.id}>
                          <button
                            onClick={() => toggleExpanded(faq.id)}
                            className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-muted/50 transition-colors"
                          >
                            <span className="font-medium">{faq.question}</span>
                            <ChevronDown
                              className={cn(
                                'h-5 w-5 shrink-0 text-muted-foreground transition-transform',
                                expandedItems.has(faq.id) && 'rotate-180'
                              )}
                            />
                          </button>
                          {expandedItems.has(faq.id) && (
                            <div className="px-4 pb-4">
                              <p className="text-muted-foreground whitespace-pre-wrap">
                                {faq.answer}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Support Options */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center text-center p-6">
            <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 flex items-center justify-center mb-4">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h3 className="font-semibold mb-2">Live Chat</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Chat with our support team in real-time
            </p>
            <Button variant="outline" className="w-full">
              Start Chat
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-center text-center p-6">
            <div className="h-12 w-12 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="font-semibold mb-2">Email Support</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get a response within 24 hours
            </p>
            <Button variant="outline" className="w-full" asChild>
              <a href="mailto:support@visionhome.ai">
                Send Email
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-center text-center p-6">
            <div className="h-12 w-12 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 flex items-center justify-center mb-4">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-semibold mb-2">Documentation</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Detailed guides and tutorials
            </p>
            <Button variant="outline" className="w-full">
              View Docs
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Still Need Help */}
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Still need help?</h3>
              <p className="text-sm text-muted-foreground">
                Our team is here to assist you with any questions
              </p>
            </div>
          </div>
          <Button>
            Contact Support
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
