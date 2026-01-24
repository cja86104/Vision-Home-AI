# Vision Home AI

**See your dream home before you build.**

Vision Home AI is an AI-powered home visualization platform that transforms photos of homes into stunning redesigns. Visualize exterior makeovers, interior renovations, landscaping changes, and outdoor living spaces—all with instant, regional cost estimates.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![License](https://img.shields.io/badge/license-private-red)

---

## 🌟 What Vision Home AI Does

Upload a photo of any home. Choose a transformation. See the result in seconds—with real cost estimates.

| Feature | Description |
|---------|-------------|
| **AI Transformations** | Convert home photos to visualize new siding, paint, roofing, landscaping, and more |
| **Cost Estimation** | Regional pricing with material breakdowns, labor costs, ROI calculations |
| **Style Library** | 50+ curated design styles from Modern Farmhouse to Mediterranean |
| **Before/After Compare** | Interactive slider comparison of original vs. transformed |
| **Project Management** | Save, organize, and share renovation projects |

---

## ✨ Core Features

### 🏠 Transformation Categories

**Exterior**
- Siding (Vinyl, Fiber Cement, Cedar, Stone Veneer)
- Roofing (Shingles, Metal, Tile, Slate)
- Windows & Doors
- Exterior Paint
- Trim & Accents
- Garage Doors

**Interior**
- Kitchen Remodels
- Bathroom Renovations
- Living Spaces
- Flooring
- Lighting

**Landscaping**
- Lawn & Garden
- Hardscaping
- Planting Beds
- Trees & Shrubs
- Irrigation

**Outdoor Living**
- Decks & Porches
- Patios
- Pools & Spas
- Outdoor Kitchens
- Fire Pits & Fireplaces
- Pergolas & Gazebos
- Fencing

### 🎨 Style Library

50+ professionally curated design styles:

| Category | Examples |
|----------|----------|
| **Modern** | Contemporary, Minimalist, Mid-Century Modern |
| **Traditional** | Colonial, Victorian, Craftsman Classic |
| **Farmhouse** | Modern Farmhouse, Rustic Farmhouse |
| **Coastal** | Beach House, Cape Cod, Coastal Contemporary |
| **Mediterranean** | Spanish Villa, Tuscan, Greek Revival |
| **Industrial** | Urban Loft, Warehouse Chic |

Each style includes:
- Color palettes with hex codes
- Compatible materials
- Cost impact ratings
- Design tips
- Gallery examples

### 💰 Real-Time Cost Estimation

Comprehensive cost calculator with:
- **Regional Pricing**: Adjusted for 8 US regions (Northeast, Southeast, Midwest, etc.)
- **Material Costs**: Low/mid/high price ranges per material
- **Labor Costs**: Regional labor multipliers
- **Permits & Inspections**: Estimated permit costs
- **Contingency**: Built-in 5-10% buffer
- **ROI Calculations**: Expected value add per transformation
- **Timeline Estimates**: Project duration in days

**27 Transformation Types** with detailed pricing:
- Siding: $3-15/sqft
- Roofing: $4-25/sqft
- Windows: $300-1,500/each
- Decks: $15-75/sqft
- Pools: $25,000-100,000+
- And more...

### 🖼️ AI Image Generation

Multiple AI models for optimal results:
- **Flux Dev** (Default): Best balance of quality and speed
- **Flux Pro**: Highest quality output
- **SDXL**: Faster processing
- **ControlNet**: Best structure preservation

Features:
- Image-to-image transformation (preserves original structure)
- Adjustable strength (0.3-0.75)
- Photorealistic output
- Safety filters enabled

### 📊 Project Management

- **Create Projects**: Organize transformations by property
- **Image Upload**: Drag-and-drop with automatic optimization
- **Transformation History**: Track all variations
- **Side-by-Side Compare**: Interactive before/after slider
- **Export & Share**: Download high-res images
- **Project Timeline**: Visualize renovation phases

### 🏢 Business Features

- **Contractor Directory**: Find local professionals
- **Quote Requests**: Generate RFQs for contractors
- **HOA Compliance**: Check design guidelines
- **Material Matching**: Find exact products
- **Progress Tracking**: Monitor renovation status
- **Custom Branding**: White-label for professionals

---

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript 5.9 |
| **React** | React 19 |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth |
| **AI** | FAL.ai (Flux, SDXL, ControlNet) |
| **Payments** | Stripe |
| **Styling** | Tailwind CSS |
| **UI** | Radix UI, Shadcn/ui |
| **Animation** | Framer Motion |
| **State** | Zustand |
| **Forms** | React Hook Form, Zod |
| **Image Processing** | Sharp |
| **Compare Slider** | react-compare-slider |

---

## 📁 Project Structure

```
vision-home-ai/
├── app/
│   ├── (auth)/                    # Authentication pages
│   │   ├── login/
│   │   ├── signup/
│   │   └── forgot-password/
│   ├── (dashboard)/               # Protected dashboard
│   │   ├── dashboard/             # Main dashboard
│   │   ├── projects/              # Project management
│   │   │   ├── new/               # Create project
│   │   │   └── [id]/              # Project detail
│   │   │       └── transform/     # Run transformation
│   │   ├── transform/             # Quick transform
│   │   ├── quick-transform/       # Fast transformation flow
│   │   ├── styles/                # Style library browser
│   │   ├── estimator/             # Cost calculator
│   │   ├── contractors/           # Contractor directory
│   │   ├── material-match/        # Material finder
│   │   ├── hoa-compliance/        # HOA checker
│   │   ├── progress/              # Project tracking
│   │   ├── help/                  # Help center
│   │   └── settings/              # User settings
│   │       └── billing/           # Subscription management
│   ├── api/
│   │   ├── auth/                  # Auth endpoints
│   │   ├── billing/               # Stripe integration
│   │   ├── contractors/           # Contractor API
│   │   ├── dashboard/             # Stats & activity
│   │   ├── presets/               # Style presets
│   │   ├── projects/              # Project CRUD
│   │   ├── transformations/       # AI transformations
│   │   ├── user/                  # User management
│   │   └── webhook/               # FAL & Stripe webhooks
│   ├── pricing/                   # Pricing page
│   └── page.tsx                   # Landing page
├── components/
│   ├── compare/                   # Before/after slider
│   ├── dashboard/                 # Dashboard components
│   ├── projects/                  # Project cards, cost display
│   ├── timeline/                  # Project timeline
│   ├── transform/                 # Transform UI
│   ├── ui/                        # Shadcn components
│   └── visualization/             # Settings panels
├── lib/
│   ├── actions/                   # Server actions
│   ├── ai/                        # FAL.ai integration
│   │   ├── fal.ts                 # Image transformation
│   │   ├── replicate.ts           # Replicate fallback
│   │   └── cache.ts               # Result caching
│   ├── constants/                 # Configuration
│   │   ├── index.ts               # Main exports
│   │   └── transformation-configs-*.ts  # 27 transformation types
│   ├── data/                      # Static data
│   │   └── styles.ts              # 50+ style definitions
│   ├── estimator/                 # Cost calculation
│   ├── hooks/                     # React hooks
│   ├── supabase/                  # Database clients
│   └── utils/                     # Utilities
│       ├── cost-calculator.ts     # Cost estimation logic
│       ├── format.ts              # Formatters
│       └── validators.ts          # Zod schemas
├── supabase/
│   └── migrations/                # Database schema
└── types/                         # TypeScript types
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Supabase account
- FAL.ai API key
- Stripe account (for payments)

### Environment Variables

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key

# FAL.ai
FAL_KEY=your_fal_api_key

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret
STRIPE_WEBHOOK_SECRET=your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_publishable_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

```bash
# Install dependencies
npm install

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

### Database Setup

The initial migration creates:
- `profiles` - User profiles with subscription info
- `projects` - Renovation projects
- `transformations` - AI transformation history
- `style_presets` - Design style library
- `materials` - Material catalog
- `regional_pricing` - Regional cost data
- `cost_estimates` - Saved estimates
- `transformation_cache` - Cached AI results

---

## 📜 Available Scripts

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run start         # Start production server
npm run lint          # Run ESLint
npm run lint:fix      # Fix linting issues
npm run type-check    # TypeScript check
npm run db:generate   # Generate Supabase types
npm run db:push       # Push migrations
npm run db:reset      # Reset database
npm run db:seed       # Seed sample data
npm run test          # Run tests
npm run test:coverage # Run tests with coverage
```

---

## 💳 Pricing Tiers

| Feature | Pro ($29.99/mo) | Business ($49.99/mo) |
|---------|-----------------|----------------------|
| Transformations | 50/month | 200/month |
| All transformation types | ✅ | ✅ |
| Interior & Exterior | ✅ | ✅ |
| Output Quality | HD | 4K |
| Cost Estimates | ✅ | ✅ |
| Side-by-side Compare | ✅ | ✅ |
| Priority Processing | ❌ | ✅ |
| Project Timeline | ❌ | ✅ |
| Contractor RFQ | ❌ | ✅ |
| Custom Branding | ❌ | ✅ |
| Support | Email | Dedicated |

---

## 🌍 Regional Pricing

Cost estimates adjusted for 8 US regions:

| Region | Labor Mult | Material Mult | States |
|--------|------------|---------------|--------|
| Northeast | 1.25 | 1.15 | NY, MA, CT, NJ, PA... |
| Southeast | 0.90 | 0.95 | FL, GA, NC, SC, TN... |
| Midwest | 0.95 | 1.00 | IL, OH, MI, IN, WI... |
| Southwest | 1.05 | 1.05 | TX, AZ, NM, OK... |
| West Coast | 1.35 | 1.20 | CA, OR, WA |
| Mountain | 1.00 | 1.05 | CO, UT, NV, ID... |
| Pacific | 1.40 | 1.25 | HI, AK |
| Mid-Atlantic | 1.15 | 1.10 | VA, MD, DE, DC |

---

## 🔒 Security

- Row Level Security (RLS) on all database tables
- Secure file uploads with size/type validation
- Supabase Auth with OAuth support
- Stripe webhook signature verification
- Rate limiting on API routes
- Input sanitization with Zod

---

## 🚢 Deployment

### Vercel (Recommended)

1. Connect repository to Vercel
2. Add environment variables
3. Deploy

### Self-Hosted

1. Build: `npm run build`
2. Start: `npm run start`
3. Configure reverse proxy
4. Set up SSL certificate

---

## 🔄 Webhook Configuration

### FAL.ai Webhook
```
POST /api/webhook/fal
```
Receives transformation completion notifications.

### Stripe Webhook
```
POST /api/webhook/stripe
```
Handles subscription events:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

---

## 📱 API Endpoints

### Projects
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create project
- `GET /api/projects/[id]` - Get project
- `PATCH /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project
- `POST /api/projects/upload` - Upload image

### Transformations
- `POST /api/transformations` - Start transformation
- `GET /api/transformations/[id]` - Get result
- `GET /api/transformations/[id]/status` - Check status

### Billing
- `POST /api/billing/checkout` - Create checkout session
- `GET /api/billing/portal` - Get billing portal URL
- `GET /api/billing/usage` - Get usage stats
- `POST /api/billing/cancel` - Cancel subscription

---

## 📄 License

Private - All rights reserved.

---

## 🤝 Support

For support, email support@visionhome.ai or visit our help center at `/help`.

---

Built with ❤️ for homeowners and professionals who dream big.
