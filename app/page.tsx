import Link from 'next/link';
import Image from 'next/image';
import {
  Zap,
  ArrowRight,
  Eye,
  Home,
  Palette,
  Calculator,
  Layers,
  TreeDeciduous,
  Sofa,
  Sparkles,
  CheckCircle,
  Star,
  Play,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

// =============================================================================
// LANDING PAGE
// =============================================================================

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-stone-900">Vision Home AI</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm text-stone-600 hover:text-stone-900">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm text-stone-600 hover:text-stone-900">
              How It Works
            </Link>
            <Link href="#pricing" className="text-sm text-stone-600 hover:text-stone-900">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm text-teal-700">
              <Zap className="h-4 w-4" />
              AI-Powered Home Visualization
            </div>

            {/* Headline */}
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              See Your Dream Home
              <span className="block text-teal-600">Before You Build</span>
            </h1>

            {/* Subheadline - UPDATED */}
            <p className="mx-auto mb-8 max-w-2xl text-lg text-stone-600 sm:text-xl">
              Transform your home inside and out with AI. Visualize new exteriors, 
              redesign interiors, plan landscaping, and get instant cost estimates—all in seconds.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup">
                <Button size="lg" className="bg-teal-600 hover:bg-teal-700">
                  Start Your Transformation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/demo">
                <Button size="lg" variant="outline">
                  <Eye className="mr-2 h-4 w-4" />
                  Try Free Preview
                </Button>
              </Link>
            </div>

            <p className="mt-4 text-sm text-stone-500">
              Preview your transformation free • Plans from $29.99/month
            </p>
          </div>
        </div>

        {/* Background Decoration */}
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-teal-100/50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-amber-100/50 blur-3xl" />
      </section>

      {/* Transformation Categories - NEW SECTION */}
      <section className="py-12 bg-white border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center mb-3">
                <Home className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="font-semibold text-stone-900">Exterior</h3>
              <p className="text-sm text-stone-500">Siding, roofing, windows, paint</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center mb-3">
                <Sofa className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="font-semibold text-stone-900">Interior</h3>
              <p className="text-sm text-stone-500">Kitchen, bath, living spaces</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
                <TreeDeciduous className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-stone-900">Landscaping</h3>
              <p className="text-sm text-stone-500">Lawn, plants, hardscape</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mb-3">
                <Layers className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-stone-900">Outdoor Living</h3>
              <p className="text-sm text-stone-500">Decks, patios, pools</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-stone-900 sm:text-4xl">
              Everything You Need to Visualize Your Renovation
            </h2>
            <p className="text-lg text-stone-600">
              From quick exterior updates to complete interior redesigns—see it all before you commit.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100">
                  <Sparkles className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  AI-Powered Transformations
                </h3>
                <p className="text-stone-600">
                  Upload a photo and watch AI transform your space in seconds. Works for exteriors, 
                  interiors, and everything in between.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                  <Palette className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  Style Library
                </h3>
                <p className="text-stone-600">
                  Choose from dozens of architectural styles, color schemes, and design aesthetics 
                  for both indoor and outdoor spaces.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                  <Calculator className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  Instant Cost Estimates
                </h3>
                <p className="text-stone-600">
                  Get realistic cost estimates based on your location and project scope. 
                  Plan your budget before talking to contractors.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                  <Layers className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  Project Stacking
                </h3>
                <p className="text-stone-600">
                  Layer multiple transformations together. See how a new kitchen looks with 
                  new flooring and fresh paint—all at once.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-rose-100">
                  <Sofa className="h-6 w-6 text-rose-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  Interior Redesign
                </h3>
                <p className="text-stone-600">
                  Transform kitchens, bathrooms, bedrooms, and living spaces. Try different 
                  styles from modern to farmhouse.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                  <TreeDeciduous className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-stone-900">
                  Seasonal Preview
                </h3>
                <p className="text-stone-600">
                  See how your landscaping looks across all four seasons. Visualize plant 
                  maturity and outdoor lighting at different times of day.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-stone-50 py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-stone-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="text-lg text-stone-600">
              Three simple steps to visualize your dream home
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="relative text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white">
                1
              </div>
              <h3 className="mb-2 text-xl font-semibold text-stone-900">Upload Your Photo</h3>
              <p className="text-stone-600">
                Take a photo of your home's exterior or any room you want to transform.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white">
                2
              </div>
              <h3 className="mb-2 text-xl font-semibold text-stone-900">Choose Your Style</h3>
              <p className="text-stone-600">
                Select from our library of styles or describe exactly what you want.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white">
                3
              </div>
              <h3 className="mb-2 text-xl font-semibold text-stone-900">See the Transformation</h3>
              <p className="text-stone-600">
                View your AI-generated transformation with side-by-side comparison and cost estimates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-stone-900 sm:text-4xl">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-stone-600">
              Choose the plan that fits your project needs
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
            {/* Pro Plan */}
            <Card className="relative border-2 shadow-lg">
              <CardContent className="p-8">
                <h3 className="mb-2 text-2xl font-bold text-stone-900">Pro</h3>
                <p className="mb-6 text-stone-600">Perfect for homeowners</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-stone-900">$29.99</span>
                  <span className="text-stone-600">/month</span>
                </div>
                <ul className="mb-8 space-y-3">
                  {[
                    '50 transformations/month',
                    'All transformation types',
                    'Interior & exterior',
                    'HD quality output',
                    'Cost estimates',
                    'Side-by-side comparison',
                    'Email support',
                  ].map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-stone-600">
                      <CheckCircle className="h-5 w-5 text-teal-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/signup?plan=pro" className="block">
                  <Button className="w-full bg-teal-600 hover:bg-teal-700">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Business Plan */}
            <Card className="relative border-2 border-teal-600 shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-teal-600 px-3 py-1 text-sm font-medium text-white">
                  Most Popular
                </span>
              </div>
              <CardContent className="p-8">
                <h3 className="mb-2 text-2xl font-bold text-stone-900">Business</h3>
                <p className="mb-6 text-stone-600">For professionals & realtors</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-stone-900">$49.99</span>
                  <span className="text-stone-600">/month</span>
                </div>
                <ul className="mb-8 space-y-3">
                  {[
                    '200 transformations/month',
                    'Everything in Pro',
                    '4K quality output',
                    'Priority processing',
                    'Project stacking & timeline',
                    'Contractor RFQ generator',
                    'Custom branding',
                    'Dedicated support',
                  ].map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-stone-600">
                      <CheckCircle className="h-5 w-5 text-teal-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/signup?plan=business" className="block">
                  <Button className="w-full bg-teal-600 hover:bg-teal-700">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-teal-600 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
            Ready to Transform Your Space?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-teal-100">
            Join thousands of homeowners and professionals using Vision Home AI 
            to visualize renovations inside and out.
          </p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="bg-white text-teal-600 hover:bg-stone-100">
              Start Free Preview
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-stone-900 py-12 text-stone-400">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                  <Home className="h-4 w-4" />
                </div>
                <span className="text-lg font-bold text-white">Vision Home AI</span>
              </div>
              <p className="text-sm">
                AI-powered home visualization for exteriors, interiors, and everything in between.
              </p>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-white">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#features" className="hover:text-white">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link href="/demo" className="hover:text-white">Demo</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-white">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-white">About</Link></li>
                <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-white">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-stone-800 pt-8 text-center text-sm">
            © {new Date().getFullYear()} Vision Home AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
