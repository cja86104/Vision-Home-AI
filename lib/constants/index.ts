// =============================================================================
// VISION HOME AI - CORE CONSTANTS
// =============================================================================

// Re-export detailed transformation configs
export * from './transformation-configs-part1';
export * from './transformation-configs-part2';

// =============================================================================
// TRANSFORMATION CATEGORIES & TYPES
// =============================================================================

export const TRANSFORMATION_CATEGORIES = {
  exterior: {
    id: 'exterior',
    name: 'Exterior Transform',
    description: 'Siding, roofing, windows, doors, paint, trim',
    icon: '🏠',
    sortOrder: 1,
  },
  outdoor: {
    id: 'outdoor',
    name: 'Outdoor Living',
    description: 'Decks, patios, pergolas, pools, outdoor kitchens',
    icon: '🌳',
    sortOrder: 2,
  },
  landscaping: {
    id: 'landscaping',
    name: 'Landscaping',
    description: 'Plants, trees, hardscape, lighting, irrigation',
    icon: '🌿',
    sortOrder: 3,
  },
  interior: {
    id: 'interior',
    name: 'Interior Redesign',
    description: 'Rooms, furniture, paint, flooring, fixtures',
    icon: '🛋️',
    sortOrder: 4,
  },
} as const;

export const TRANSFORMATION_TYPES = {
  // Exterior
  siding: {
    id: 'siding',
    name: 'Siding',
    category: 'exterior',
    icon: '🏠',
    avgCostPerSqFt: { low: 6, mid: 12, high: 20 },
    laborPercent: 0.45,
    description: 'Vinyl, fiber cement, wood, or composite siding',
  },
  roofing: {
    id: 'roofing',
    name: 'Roofing',
    category: 'exterior',
    icon: '🏗️',
    avgCostPerSqFt: { low: 4, mid: 8, high: 15 },
    laborPercent: 0.50,
    description: 'Shingles, metal, tile, or flat roofing',
  },
  windows: {
    id: 'windows',
    name: 'Windows',
    category: 'exterior',
    icon: '🪟',
    avgCostPerUnit: { low: 300, mid: 650, high: 1200 },
    laborPercent: 0.35,
    description: 'Double-hung, casement, bay, or picture windows',
  },
  doors: {
    id: 'doors',
    name: 'Doors',
    category: 'exterior',
    icon: '🚪',
    avgCostPerUnit: { low: 500, mid: 1500, high: 4000 },
    laborPercent: 0.30,
    description: 'Entry doors, French doors, sliding doors',
  },
  exterior_paint: {
    id: 'exterior_paint',
    name: 'Exterior Paint',
    category: 'exterior',
    icon: '🎨',
    avgCostPerSqFt: { low: 2, mid: 4, high: 7 },
    laborPercent: 0.60,
    description: 'Full exterior painting with prep work',
  },
  trim_accents: {
    id: 'trim_accents',
    name: 'Trim & Accents',
    category: 'exterior',
    icon: '✨',
    avgCostPerLinFt: { low: 8, mid: 15, high: 30 },
    laborPercent: 0.50,
    description: 'Fascia, soffit, corner boards, shutters',
  },
  gutters: {
    id: 'gutters',
    name: 'Gutters',
    category: 'exterior',
    icon: '🌧️',
    avgCostPerLinFt: { low: 6, mid: 12, high: 25 },
    laborPercent: 0.40,
    description: 'Seamless aluminum, copper, or vinyl gutters',
  },
  // Outdoor Living
  deck: {
    id: 'deck',
    name: 'Deck',
    category: 'outdoor',
    icon: '🪵',
    avgCostPerSqFt: { low: 25, mid: 45, high: 80 },
    laborPercent: 0.45,
    description: 'Composite, pressure-treated, or hardwood decking',
  },
  patio: {
    id: 'patio',
    name: 'Patio',
    category: 'outdoor',
    icon: '🧱',
    avgCostPerSqFt: { low: 15, mid: 30, high: 55 },
    laborPercent: 0.50,
    description: 'Concrete, pavers, flagstone, or stamped concrete',
  },
  pergola: {
    id: 'pergola',
    name: 'Pergola',
    category: 'outdoor',
    icon: '🏛️',
    avgCostPerUnit: { low: 3000, mid: 8000, high: 20000 },
    laborPercent: 0.40,
    description: 'Freestanding or attached pergola structures',
  },
  pool: {
    id: 'pool',
    name: 'Pool',
    category: 'outdoor',
    icon: '🏊',
    avgCostPerUnit: { low: 35000, mid: 65000, high: 150000 },
    laborPercent: 0.45,
    description: 'In-ground gunite, fiberglass, or vinyl pools',
  },
  outdoor_kitchen: {
    id: 'outdoor_kitchen',
    name: 'Outdoor Kitchen',
    category: 'outdoor',
    icon: '🍳',
    avgCostPerUnit: { low: 8000, mid: 20000, high: 50000 },
    laborPercent: 0.40,
    description: 'Built-in grills, counters, sinks, refrigeration',
  },
  fire_pit: {
    id: 'fire_pit',
    name: 'Fire Pit',
    category: 'outdoor',
    icon: '🔥',
    avgCostPerUnit: { low: 1500, mid: 4000, high: 12000 },
    laborPercent: 0.45,
    description: 'Gas or wood-burning fire pits and fireplaces',
  },
  fencing: {
    id: 'fencing',
    name: 'Fencing',
    category: 'outdoor',
    icon: '🏡',
    avgCostPerLinFt: { low: 15, mid: 35, high: 75 },
    laborPercent: 0.45,
    description: 'Wood, vinyl, aluminum, or composite fencing',
  },
  // Landscaping
  lawn_turf: {
    id: 'lawn_turf',
    name: 'Lawn & Turf',
    category: 'landscaping',
    icon: '🌱',
    avgCostPerSqFt: { low: 2, mid: 5, high: 12 },
    laborPercent: 0.55,
    description: 'Sod installation, seeding, or artificial turf',
  },
  plants_shrubs: {
    id: 'plants_shrubs',
    name: 'Plants & Shrubs',
    category: 'landscaping',
    icon: '🌺',
    avgCostPerUnit: { low: 50, mid: 150, high: 400 },
    laborPercent: 0.40,
    description: 'Perennials, shrubs, hedges, flower beds',
  },
  trees: {
    id: 'trees',
    name: 'Trees',
    category: 'landscaping',
    icon: '🌳',
    avgCostPerUnit: { low: 200, mid: 600, high: 2000 },
    laborPercent: 0.35,
    description: 'Shade trees, ornamental trees, evergreens',
  },
  hardscape: {
    id: 'hardscape',
    name: 'Hardscape',
    category: 'landscaping',
    icon: '🪨',
    avgCostPerSqFt: { low: 12, mid: 25, high: 50 },
    laborPercent: 0.50,
    description: 'Walkways, retaining walls, stone features',
  },
  outdoor_lighting: {
    id: 'outdoor_lighting',
    name: 'Outdoor Lighting',
    category: 'landscaping',
    icon: '💡',
    avgCostPerUnit: { low: 100, mid: 300, high: 800 },
    laborPercent: 0.45,
    description: 'Path lights, spotlights, string lights, smart controls',
  },
  irrigation: {
    id: 'irrigation',
    name: 'Irrigation',
    category: 'landscaping',
    icon: '💧',
    avgCostPerSqFt: { low: 1, mid: 2.5, high: 5 },
    laborPercent: 0.50,
    description: 'Sprinkler systems, drip irrigation, smart controllers',
  },
  driveway: {
    id: 'driveway',
    name: 'Driveway',
    category: 'landscaping',
    icon: '🚗',
    avgCostPerSqFt: { low: 8, mid: 15, high: 30 },
    laborPercent: 0.50,
    description: 'Concrete, asphalt, pavers, or gravel driveways',
  },
  // Interior
  living_room: {
    id: 'living_room',
    name: 'Living Room',
    category: 'interior',
    icon: '🛋️',
    avgCostPerSqFt: { low: 20, mid: 50, high: 120 },
    laborPercent: 0.35,
    description: 'Full living room redesign and renovation',
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    category: 'interior',
    icon: '🍽️',
    avgCostPerSqFt: { low: 100, mid: 200, high: 400 },
    laborPercent: 0.40,
    description: 'Kitchen remodel with cabinets, counters, appliances',
  },
  bathroom: {
    id: 'bathroom',
    name: 'Bathroom',
    category: 'interior',
    icon: '🚿',
    avgCostPerSqFt: { low: 150, mid: 300, high: 600 },
    laborPercent: 0.45,
    description: 'Bathroom renovation with fixtures, tile, vanity',
  },
  bedroom: {
    id: 'bedroom',
    name: 'Bedroom',
    category: 'interior',
    icon: '🛏️',
    avgCostPerSqFt: { low: 15, mid: 35, high: 80 },
    laborPercent: 0.30,
    description: 'Bedroom redesign with flooring, paint, fixtures',
  },
  flooring: {
    id: 'flooring',
    name: 'Flooring',
    category: 'interior',
    icon: '🪵',
    avgCostPerSqFt: { low: 6, mid: 12, high: 25 },
    laborPercent: 0.40,
    description: 'Hardwood, tile, vinyl, or carpet installation',
  },
  interior_paint: {
    id: 'interior_paint',
    name: 'Interior Paint',
    category: 'interior',
    icon: '🎨',
    avgCostPerSqFt: { low: 2, mid: 4, high: 8 },
    laborPercent: 0.65,
    description: 'Interior painting with prep and finish work',
  },
} as const;

export type TransformationTypeId = keyof typeof TRANSFORMATION_TYPES;
export type TransformationCategoryId = keyof typeof TRANSFORMATION_CATEGORIES;

// =============================================================================
// REGIONAL PRICING MULTIPLIERS
// =============================================================================

interface Region {
  id: string;
  name: string;
  states: readonly string[];
  laborMult: number;
  materialMult: number;
  permitMult: number;
}

export const REGIONS: Record<string, Region> = {
  northeast: {
    id: 'northeast',
    name: 'Northeast',
    states: ['CT', 'ME', 'MA', 'NH', 'NJ', 'NY', 'PA', 'RI', 'VT'],
    laborMult: 1.35,
    materialMult: 1.20,
    permitMult: 1.25,
  },
  southeast: {
    id: 'southeast',
    name: 'Southeast',
    states: ['AL', 'FL', 'GA', 'KY', 'MS', 'NC', 'SC', 'TN', 'VA', 'WV'],
    laborMult: 1.00,
    materialMult: 1.00,
    permitMult: 1.00,
  },
  midwest: {
    id: 'midwest',
    name: 'Midwest',
    states: ['IL', 'IN', 'IA', 'KS', 'MI', 'MN', 'MO', 'NE', 'ND', 'OH', 'SD', 'WI'],
    laborMult: 1.05,
    materialMult: 1.00,
    permitMult: 1.05,
  },
  southwest: {
    id: 'southwest',
    name: 'Southwest',
    states: ['AZ', 'NM', 'OK', 'TX'],
    laborMult: 0.95,
    materialMult: 1.00,
    permitMult: 0.95,
  },
  west: {
    id: 'west',
    name: 'West Coast',
    states: ['CA', 'OR', 'WA', 'HI', 'AK'],
    laborMult: 1.45,
    materialMult: 1.30,
    permitMult: 1.35,
  },
  mountain: {
    id: 'mountain',
    name: 'Mountain',
    states: ['CO', 'ID', 'MT', 'NV', 'UT', 'WY'],
    laborMult: 1.10,
    materialMult: 1.05,
    permitMult: 1.10,
  },
};

export type RegionId = keyof typeof REGIONS;

// =============================================================================
// PROJECT PHASES
// =============================================================================

export const PROJECT_PHASES = {
  planning: {
    id: 'planning',
    name: 'Planning',
    description: 'Design and visualization',
    icon: '📐',
    color: '#6366f1',
  },
  permits: {
    id: 'permits',
    name: 'Permits',
    description: 'Permit applications and approvals',
    icon: '📋',
    color: '#f59e0b',
  },
  preparation: {
    id: 'preparation',
    name: 'Preparation',
    description: 'Site prep and material ordering',
    icon: '🔧',
    color: '#8b5cf6',
  },
  construction: {
    id: 'construction',
    name: 'Construction',
    description: 'Active construction work',
    icon: '🏗️',
    color: '#3b82f6',
  },
  finishing: {
    id: 'finishing',
    name: 'Finishing',
    description: 'Final touches and cleanup',
    icon: '✨',
    color: '#10b981',
  },
  complete: {
    id: 'complete',
    name: 'Complete',
    description: 'Project finished',
    icon: '✅',
    color: '#22c55e',
  },
} as const;

// =============================================================================
// STYLE CATEGORIES
// =============================================================================

export const STYLE_CATEGORIES = {
  architectural: {
    id: 'architectural',
    name: 'Architectural Styles',
    description: 'Complete home style transformations',
  },
  color_scheme: {
    id: 'color_scheme',
    name: 'Color Schemes',
    description: 'Exterior color palettes',
  },
  material: {
    id: 'material',
    name: 'Materials',
    description: 'Specific material styles',
  },
  outdoor: {
    id: 'outdoor',
    name: 'Outdoor Living',
    description: 'Outdoor space designs',
  },
  interior: {
    id: 'interior',
    name: 'Interior Styles',
    description: 'Room design aesthetics',
  },
} as const;

// =============================================================================
// SUBSCRIPTION TIERS
// =============================================================================

export const SUBSCRIPTION_TIERS = {
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 29.99,
    transformsPerMonth: 50,
    maxResolution: 1024,
    features: [
      'All transformation types',
      'All style presets',
      'HD quality output',
      'Cost estimates',
      'Side-by-side comparisons',
      'Download full resolution',
      'Unlimited projects',
      'Email support',
    ],
  },
  business: {
    id: 'business',
    name: 'Business',
    price: 49.99,
    transformsPerMonth: 200,
    maxResolution: 1536,
    features: [
      'Everything in Pro',
      '4K quality output',
      'Priority processing',
      'Project stacking & timeline',
      'Contractor RFQ generator',
      'Custom branding',
      'API access',
      'Dedicated support',
    ],
  },
} as const;

// =============================================================================
// SEASONS FOR VISUALIZATION
// =============================================================================

export const SEASONS = {
  spring: { id: 'spring', name: 'Spring', icon: '🌸', months: [3, 4, 5] },
  summer: { id: 'summer', name: 'Summer', icon: '☀️', months: [6, 7, 8] },
  fall: { id: 'fall', name: 'Fall', icon: '🍂', months: [9, 10, 11] },
  winter: { id: 'winter', name: 'Winter', icon: '❄️', months: [12, 1, 2] },
} as const;

// =============================================================================
// TIME OF DAY FOR VISUALIZATION
// =============================================================================

export const TIME_OF_DAY = {
  morning: { id: 'morning', name: 'Morning', icon: '🌅', hours: [6, 7, 8, 9, 10] },
  midday: { id: 'midday', name: 'Midday', icon: '☀️', hours: [11, 12, 13, 14] },
  afternoon: { id: 'afternoon', name: 'Afternoon', icon: '🌤️', hours: [15, 16, 17] },
  evening: { id: 'evening', name: 'Evening', icon: '🌆', hours: [18, 19, 20] },
  night: { id: 'night', name: 'Night', icon: '🌙', hours: [21, 22, 23, 0, 1, 2, 3, 4, 5] },
} as const;

// =============================================================================
// ROI FACTORS BY TRANSFORMATION TYPE
// =============================================================================

export const ROI_FACTORS: Record<string, { avgROI: number; description: string }> = {
  siding: { avgROI: 0.75, description: 'Recovers 75% of cost on average' },
  roofing: { avgROI: 0.65, description: 'Essential for home value protection' },
  windows: { avgROI: 0.70, description: 'Energy savings add value' },
  doors: { avgROI: 0.90, description: 'High curb appeal impact' },
  exterior_paint: { avgROI: 0.60, description: 'Low cost, high visual impact' },
  deck: { avgROI: 0.70, description: 'Adds outdoor living space' },
  patio: { avgROI: 0.55, description: 'Extends entertaining areas' },
  kitchen: { avgROI: 0.75, description: 'Highest ROI interior project' },
  bathroom: { avgROI: 0.70, description: 'Strong buyer appeal' },
  lawn_turf: { avgROI: 1.00, description: 'Can exceed 100% ROI' },
  hardscape: { avgROI: 0.65, description: 'Improves outdoor usability' },
  fencing: { avgROI: 0.50, description: 'Privacy and security value' },
  pool: { avgROI: 0.45, description: 'Lifestyle addition, lower ROI' },
  outdoor_kitchen: { avgROI: 0.55, description: 'Entertainment value' },
  driveway: { avgROI: 0.60, description: 'Curb appeal essential' },
};

// =============================================================================
// HELPER: GET ALL CONFIGS MERGED
// =============================================================================

import { TRANSFORMATION_CONFIGS } from './transformation-configs-part1';
import { LANDSCAPING_CONFIGS, INTERIOR_CONFIGS } from './transformation-configs-part2';

export const ALL_TRANSFORMATION_CONFIGS = {
  ...TRANSFORMATION_CONFIGS,
  ...LANDSCAPING_CONFIGS,
  ...INTERIOR_CONFIGS,
};

export type AllTransformationConfigId = keyof typeof ALL_TRANSFORMATION_CONFIGS;
