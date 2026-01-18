// =============================================================================
// VISION HOME AI - COST CALCULATOR
// =============================================================================

import {
  TRANSFORMATION_TYPES,
  REGIONS,
  ROI_FACTORS,
  type TransformationTypeId,
  type RegionId,
} from '@/lib/constants';

// =============================================================================
// TYPES
// =============================================================================

export interface CostRange {
  low: number;
  mid: number;
  high: number;
}

export interface CostLineItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  unitCost: CostRange;
  totalCost: CostRange;
  category: 'material' | 'labor' | 'permit' | 'other';
}

export interface CostEstimate {
  transformationType: TransformationTypeId;
  transformationName: string;
  region: RegionId;
  regionName: string;
  
  // Dimensions
  quantity: number;
  unit: string;
  
  // Cost breakdown
  materialCost: CostRange;
  laborCost: CostRange;
  permitCost: CostRange;
  contingency: CostRange;
  totalCost: CostRange;
  
  // Per unit
  costPerUnit: CostRange;
  
  // Line items
  lineItems: CostLineItem[];
  
  // ROI
  estimatedROI: number;
  estimatedValueAdd: CostRange;
  
  // Multipliers applied
  laborMultiplier: number;
  materialMultiplier: number;
  permitMultiplier: number;
  
  // Timeline estimate
  estimatedDays: { low: number; mid: number; high: number };
  
  // Metadata
  calculatedAt: string;
  disclaimer: string;
}

export interface ProjectStackEstimate {
  phases: Array<{
    phaseNumber: number;
    transformationType: TransformationTypeId;
    transformationName: string;
    estimate: CostEstimate;
    cumulativeCost: CostRange;
    startDay: number;
    endDay: number;
  }>;
  totalCost: CostRange;
  totalDays: { low: number; mid: number; high: number };
  totalROI: number;
  totalValueAdd: CostRange;
}

// =============================================================================
// HELPERS
// =============================================================================

function getRegionFromState(state: string): RegionId {
  for (const [regionId, region] of Object.entries(REGIONS)) {
    if (region.states.includes(state.toUpperCase())) {
      return regionId as RegionId;
    }
  }
  return 'southeast'; // Default
}

function applyMultiplier(range: CostRange, multiplier: number): CostRange {
  return {
    low: Math.round(range.low * multiplier),
    mid: Math.round(range.mid * multiplier),
    high: Math.round(range.high * multiplier),
  };
}

function addRanges(...ranges: CostRange[]): CostRange {
  return {
    low: ranges.reduce((sum, r) => sum + r.low, 0),
    mid: ranges.reduce((sum, r) => sum + r.mid, 0),
    high: ranges.reduce((sum, r) => sum + r.high, 0),
  };
}

function multiplyRange(range: CostRange, factor: number): CostRange {
  return {
    low: Math.round(range.low * factor),
    mid: Math.round(range.mid * factor),
    high: Math.round(range.high * factor),
  };
}

// =============================================================================
// MAIN CALCULATOR
// =============================================================================

export function calculateCostEstimate(
  transformationType: TransformationTypeId,
  quantity: number,
  regionOrState: RegionId | string
): CostEstimate {
  const typeConfig = TRANSFORMATION_TYPES[transformationType];
  if (!typeConfig) {
    throw new Error(`Unknown transformation type: ${transformationType}`);
  }

  // Determine region
  const regionId = REGIONS[regionOrState as RegionId]
    ? (regionOrState as RegionId)
    : getRegionFromState(regionOrState);
  const region = REGIONS[regionId];

  // Determine unit and base costs
  let unit = 'sq ft';
  let baseCostRange: CostRange;
  
  if ('avgCostPerSqFt' in typeConfig) {
    baseCostRange = typeConfig.avgCostPerSqFt;
    unit = 'sq ft';
  } else if ('avgCostPerLinFt' in typeConfig) {
    baseCostRange = typeConfig.avgCostPerLinFt;
    unit = 'lin ft';
  } else if ('avgCostPerUnit' in typeConfig) {
    baseCostRange = typeConfig.avgCostPerUnit;
    unit = 'unit';
  } else {
    baseCostRange = { low: 10, mid: 20, high: 40 };
  }

  // Calculate base total
  const baseTotalCost: CostRange = {
    low: baseCostRange.low * quantity,
    mid: baseCostRange.mid * quantity,
    high: baseCostRange.high * quantity,
  };

  // Split into material and labor
  const laborPercent = typeConfig.laborPercent;
  const materialPercent = 1 - laborPercent;

  const baseMaterialCost = multiplyRange(baseTotalCost, materialPercent);
  const baseLaborCost = multiplyRange(baseTotalCost, laborPercent);

  // Apply regional multipliers
  const materialCost = applyMultiplier(baseMaterialCost, region.materialMult);
  const laborCost = applyMultiplier(baseLaborCost, region.laborMult);

  // Permit costs (typically 1-3% of total)
  const permitCost: CostRange = {
    low: Math.round(baseTotalCost.low * 0.01 * region.permitMult),
    mid: Math.round(baseTotalCost.mid * 0.02 * region.permitMult),
    high: Math.round(baseTotalCost.high * 0.03 * region.permitMult),
  };

  // Subtotal before contingency
  const subtotal = addRanges(materialCost, laborCost, permitCost);

  // Contingency (5-10%)
  const contingency: CostRange = {
    low: Math.round(subtotal.low * 0.05),
    mid: Math.round(subtotal.mid * 0.07),
    high: Math.round(subtotal.high * 0.10),
  };

  // Total
  const totalCost = addRanges(subtotal, contingency);

  // Cost per unit
  const costPerUnit: CostRange = {
    low: Math.round(totalCost.low / quantity),
    mid: Math.round(totalCost.mid / quantity),
    high: Math.round(totalCost.high / quantity),
  };

  // ROI calculation
  const roiFactor = ROI_FACTORS[transformationType]?.avgROI || 0.5;
  const estimatedValueAdd = multiplyRange(totalCost, roiFactor);

  // Timeline estimation (rough: $1000-2000 per day of work)
  const estimatedDays = {
    low: Math.max(1, Math.ceil(totalCost.low / 2000)),
    mid: Math.max(1, Math.ceil(totalCost.mid / 1500)),
    high: Math.max(2, Math.ceil(totalCost.high / 1000)),
  };

  // Generate line items
  const lineItems = generateLineItems(
    transformationType,
    quantity,
    unit,
    materialCost,
    laborCost,
    permitCost,
    contingency
  );

  return {
    transformationType,
    transformationName: typeConfig.name,
    region: regionId,
    regionName: region.name,
    quantity,
    unit,
    materialCost,
    laborCost,
    permitCost,
    contingency,
    totalCost,
    costPerUnit,
    lineItems,
    estimatedROI: roiFactor,
    estimatedValueAdd,
    laborMultiplier: region.laborMult,
    materialMultiplier: region.materialMult,
    permitMultiplier: region.permitMult,
    estimatedDays,
    calculatedAt: new Date().toISOString(),
    disclaimer:
      'These estimates are based on regional averages and may vary based on specific materials, contractor rates, site conditions, and market factors. Get multiple quotes from licensed contractors for accurate pricing.',
  };
}

// =============================================================================
// LINE ITEMS GENERATOR
// =============================================================================

function generateLineItems(
  type: TransformationTypeId,
  quantity: number,
  unit: string,
  materialCost: CostRange,
  laborCost: CostRange,
  permitCost: CostRange,
  contingency: CostRange
): CostLineItem[] {
  const items: CostLineItem[] = [];

  // Material line item
  items.push({
    id: 'materials',
    name: 'Materials',
    description: getMaterialDescription(type),
    quantity,
    unit,
    unitCost: {
      low: Math.round(materialCost.low / quantity),
      mid: Math.round(materialCost.mid / quantity),
      high: Math.round(materialCost.high / quantity),
    },
    totalCost: materialCost,
    category: 'material',
  });

  // Labor line item
  items.push({
    id: 'labor',
    name: 'Labor & Installation',
    description: 'Professional installation including prep work',
    quantity,
    unit,
    unitCost: {
      low: Math.round(laborCost.low / quantity),
      mid: Math.round(laborCost.mid / quantity),
      high: Math.round(laborCost.high / quantity),
    },
    totalCost: laborCost,
    category: 'labor',
  });

  // Permit line item
  items.push({
    id: 'permits',
    name: 'Permits & Inspections',
    description: 'Building permits and required inspections',
    quantity: 1,
    unit: 'project',
    unitCost: permitCost,
    totalCost: permitCost,
    category: 'permit',
  });

  // Contingency line item
  items.push({
    id: 'contingency',
    name: 'Contingency',
    description: 'Buffer for unexpected costs (5-10%)',
    quantity: 1,
    unit: 'project',
    unitCost: contingency,
    totalCost: contingency,
    category: 'other',
  });

  return items;
}

function getMaterialDescription(type: TransformationTypeId): string {
  const descriptions: Partial<Record<TransformationTypeId, string>> = {
    siding: 'Siding panels, underlayment, trim, fasteners',
    roofing: 'Shingles/panels, underlayment, flashing, vents',
    windows: 'Window units, trim kits, flashing, insulation',
    doors: 'Door units, hardware, weatherstripping, trim',
    paint: 'Exterior paint, primer, caulk, tape, supplies',
    deck: 'Decking boards, framing lumber, hardware, railings',
    patio: 'Pavers/concrete, base materials, edge restraints',
    pool: 'Pool shell, equipment, decking, safety features',
    landscaping: 'Plants, mulch, soil amendments, edging',
    kitchen: 'Cabinets, countertops, fixtures, appliances',
    bathroom: 'Fixtures, tile, vanity, lighting, accessories',
  };
  return descriptions[type] || 'Project materials and supplies';
}

// =============================================================================
// PROJECT STACK CALCULATOR
// =============================================================================

export function calculateProjectStack(
  transformations: Array<{ type: TransformationTypeId; quantity: number }>,
  regionOrState: RegionId | string
): ProjectStackEstimate {
  const phases: ProjectStackEstimate['phases'] = [];
  let cumulativeCost: CostRange = { low: 0, mid: 0, high: 0 };
  let currentDay = 0;
  let totalROI = 0;
  let totalValueAdd: CostRange = { low: 0, mid: 0, high: 0 };

  transformations.forEach((transform, index) => {
    const estimate = calculateCostEstimate(
      transform.type,
      transform.quantity,
      regionOrState
    );

    cumulativeCost = addRanges(cumulativeCost, estimate.totalCost);
    totalROI += estimate.estimatedROI;
    totalValueAdd = addRanges(totalValueAdd, estimate.estimatedValueAdd);

    const startDay = currentDay + 1;
    const endDay = currentDay + estimate.estimatedDays.mid;
    currentDay = endDay;

    phases.push({
      phaseNumber: index + 1,
      transformationType: transform.type,
      transformationName: estimate.transformationName,
      estimate,
      cumulativeCost: { ...cumulativeCost },
      startDay,
      endDay,
    });
  });

  return {
    phases,
    totalCost: cumulativeCost,
    totalDays: {
      low: phases.reduce((sum, p) => sum + p.estimate.estimatedDays.low, 0),
      mid: phases.reduce((sum, p) => sum + p.estimate.estimatedDays.mid, 0),
      high: phases.reduce((sum, p) => sum + p.estimate.estimatedDays.high, 0),
    },
    totalROI: totalROI / transformations.length,
    totalValueAdd,
  };
}

// =============================================================================
// BUDGET OPTIMIZER
// =============================================================================

export function optimizeForBudget(
  budget: number,
  desiredTransformations: TransformationTypeId[],
  regionOrState: RegionId | string
): {
  feasible: Array<{ type: TransformationTypeId; estimate: CostEstimate }>;
  notFeasible: Array<{ type: TransformationTypeId; estimate: CostEstimate; shortfall: number }>;
  remainingBudget: number;
  totalCost: number;
} {
  const estimates = desiredTransformations.map((type) => ({
    type,
    estimate: calculateCostEstimate(type, 100, regionOrState), // Default 100 sqft for comparison
  }));

  // Sort by ROI (highest first)
  estimates.sort((a, b) => b.estimate.estimatedROI - a.estimate.estimatedROI);

  const feasible: typeof estimates = [];
  const notFeasible: Array<{ type: TransformationTypeId; estimate: CostEstimate; shortfall: number }> = [];
  let remainingBudget = budget;

  for (const item of estimates) {
    if (item.estimate.totalCost.mid <= remainingBudget) {
      feasible.push(item);
      remainingBudget -= item.estimate.totalCost.mid;
    } else {
      notFeasible.push({
        ...item,
        shortfall: item.estimate.totalCost.mid - remainingBudget,
      });
    }
  }

  return {
    feasible,
    notFeasible,
    remainingBudget,
    totalCost: budget - remainingBudget,
  };
}

// =============================================================================
// FORMAT HELPERS
// =============================================================================

export function formatCurrency(
  value: number,
  options?: { compact?: boolean; decimals?: number }
): string {
  const { compact = false, decimals = 0 } = options || {};

  if (compact && Math.abs(value) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCostRange(range: CostRange): string {
  return `${formatCurrency(range.low)} - ${formatCurrency(range.high)}`;
}

export function formatDaysRange(days: { low: number; mid: number; high: number }): string {
  if (days.low === days.high) {
    return `${days.mid} days`;
  }
  return `${days.low}-${days.high} days`;
}
