import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-12-18.acacia",
  typescript: true,
});

// Price IDs - Replace with your actual Stripe price IDs
export const PRICE_IDS = {
  PRO_MONTHLY: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || "price_pro_monthly",
  PRO_YEARLY: process.env.STRIPE_PRO_YEARLY_PRICE_ID || "price_pro_yearly",
  LIFETIME: process.env.STRIPE_LIFETIME_PRICE_ID || "price_lifetime",
} as const;

// Product configuration
export const PLANS = {
  free: {
    name: "Free",
    description: "For getting started",
    price: 0,
    features: [
      "Up to 50 code snippets",
      "1 landing page",
      "Basic analytics",
      "Community support",
    ],
    limits: {
      snippets: 50,
      landingPages: 1,
      contacts: 100,
      projects: 3,
      aiCredits: 10,
    },
  },
  pro: {
    name: "Pro",
    description: "For serious founders",
    monthlyPrice: 29,
    yearlyPrice: 290,
    features: [
      "Unlimited code snippets",
      "Unlimited landing pages",
      "Advanced analytics",
      "Priority support",
      "Team collaboration",
      "API access",
      "Custom domains",
      "White-label options",
    ],
    limits: {
      snippets: -1, // unlimited
      landingPages: -1,
      contacts: -1,
      projects: -1,
      aiCredits: 1000,
    },
  },
  lifetime: {
    name: "Lifetime",
    description: "Pay once, use forever",
    price: 299,
    features: [
      "Everything in Pro",
      "Lifetime updates",
      "Founding member badge",
      "Early access to new features",
      "Direct founder support",
    ],
    limits: {
      snippets: -1,
      landingPages: -1,
      contacts: -1,
      projects: -1,
      aiCredits: -1, // unlimited
    },
  },
} as const;

export type PlanType = keyof typeof PLANS;

export function getPlanLimits(plan: PlanType) {
  return PLANS[plan].limits;
}

export function canAccessFeature(
  plan: PlanType,
  feature: keyof typeof PLANS.free.limits,
  currentUsage: number
): boolean {
  const limit = PLANS[plan].limits[feature];
  if (limit === -1) return true; // unlimited
  return currentUsage < limit;
}
