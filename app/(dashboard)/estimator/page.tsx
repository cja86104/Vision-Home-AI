'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calculator,
  DollarSign,
  MapPin,
  Ruler,
  TrendingUp,
  Loader2,
  ChevronDown,
  ChevronUp,
  Plus,
  X,
  Wand2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader, SectionHeader } from '@/components/ui/section-header';
import { StatCard, StatGroup } from '@/components/ui/stat-card';
import {
  CostRangeDisplay,
  CostBreakdownBar,
  CostLineItem,
  ROIIndicator,
  CostDisclaimer,
} from '@/components/ui/cost-display';
import { TransformationTypeSelector, SelectedTypesDisplay } from '@/components/transform/type-selector';
import { ProjectStackTimeline } from '@/components/timeline/project-timeline';
import {
  calculateCostEstimate,
  calculateProjectStack,
  formatCurrency,
  formatDaysRange,
  type CostEstimate,
  type ProjectStackEstimate,
} from '@/lib/utils/cost-calculator';
import { TRANSFORMATION_TYPES, REGIONS, type TransformationTypeId, type RegionId } from '@/lib/constants';
import { cn } from '@/lib/utils';

// =============================================================================
// ESTIMATOR PAGE
// =============================================================================

export default function EstimatorPage() {
  // Mode: single or stack
  const [mode, setMode] = React.useState<'single' | 'stack'>('single');

  // Single estimate state
  const [selectedType, setSelectedType] = React.useState<TransformationTypeId | null>(null);
  const [quantity, setQuantity] = React.useState('1000');
  const [region, setRegion] = React.useState<RegionId>('southeast');
  const [isCalculating, setIsCalculating] = React.useState(false);
  const [estimate, setEstimate] = React.useState<CostEstimate | null>(null);
  const [showLineItems, setShowLineItems] = React.useState(false);

  // Stack estimate state
  const [stackTypes, setStackTypes] = React.useState<TransformationTypeId[]>([]);
  const [stackEstimate, setStackEstimate] = React.useState<ProjectStackEstimate | null>(null);

  // =============================================================================
  // CALCULATE SINGLE ESTIMATE
  // =============================================================================

  const handleCalculateSingle = () => {
    if (!selectedType) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) return;

    setIsCalculating(true);

    setTimeout(() => {
      try {
        const result = calculateCostEstimate(selectedType, qty, region);
        setEstimate(result);
      } catch (error) {
        console.error('Calculation error:', error);
      } finally {
        setIsCalculating(false);
      }
    }, 300);
  };

  // =============================================================================
  // CALCULATE STACK ESTIMATE
  // =============================================================================

  const handleCalculateStack = () => {
    if (stackTypes.length === 0) return;

    setIsCalculating(true);

    setTimeout(() => {
      try {
        const transformations = stackTypes.map((type) => ({
          type,
          quantity: parseInt(quantity) || 1000,
        }));
        const result = calculateProjectStack(transformations, region);
        setStackEstimate(result);
      } catch (error) {
        console.error('Calculation error:', error);
      } finally {
        setIsCalculating(false);
      }
    }, 300);
  };

  // =============================================================================
  // GET UNIT FOR TYPE
  // =============================================================================

  const getUnitForType = (type: TransformationTypeId): string => {
    const config = TRANSFORMATION_TYPES[type];
    if ('avgCostPerSqFt' in config) return 'sq ft';
    if ('avgCostPerLinFt' in config) return 'lin ft';
    if ('avgCostPerUnit' in config) return 'units';
    return 'sq ft';
  };

  // =============================================================================
  // RENDER
  // =============================================================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Cost Estimator"
        description="Get accurate renovation cost estimates based on your location and project scope"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant={mode === 'single' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('single')}
            >
              <Calculator className="mr-2 h-4 w-4" />
              Single Project
            </Button>
            <Button
              variant={mode === 'stack' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('stack')}
            >
              <Layers className="mr-2 h-4 w-4" />
              Project Stack
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Region Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Region</Label>
                <Select value={region} onValueChange={(v) => setRegion(v as RegionId)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(REGIONS).map(([id, r]) => (
                      <SelectItem key={id} value={id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Labor: {REGIONS[region].laborMult}x • Materials: {REGIONS[region].materialMult}x
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">
                  {mode === 'single' && selectedType
                    ? `Area (${getUnitForType(selectedType)})`
                    : 'Default Area (sq ft)'}
                </Label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="quantity"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1000"
                    className="pl-9"
                    min="1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Type Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {mode === 'single' ? 'Select Project Type' : 'Build Your Stack'}
              </CardTitle>
              <CardDescription>
                {mode === 'single'
                  ? 'Choose the type of renovation'
                  : 'Add multiple projects to see combined timeline & costs'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mode === 'single' ? (
                <TransformationTypeSelector
                  value={selectedType || undefined}
                  onChange={setSelectedType}
                  showCategories={false}
                  columns={3}
                  size="sm"
                />
              ) : (
                <div className="space-y-4">
                  <TransformationTypeSelector
                    value={undefined}
                    onChange={(type) => {
                      if (!stackTypes.includes(type)) {
                        setStackTypes([...stackTypes, type]);
                      }
                    }}
                    showCategories={false}
                    columns={3}
                    size="sm"
                  />

                  {stackTypes.length > 0 && (
                    <div className="pt-4 border-t">
                      <Label className="text-xs text-muted-foreground mb-2 block">
                        Selected Projects ({stackTypes.length})
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {stackTypes.map((type, index) => {
                          const config = TRANSFORMATION_TYPES[type];
                          return (
                            <div
                              key={`${type}-${index}`}
                              className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1"
                            >
                              <span className="text-sm">{config.icon}</span>
                              <span className="text-sm font-medium">{config.name}</span>
                              <button
                                onClick={() => setStackTypes(stackTypes.filter((_, i) => i !== index))}
                                className="ml-1 hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Calculate Button */}
          <Button
            className="w-full"
            size="lg"
            onClick={mode === 'single' ? handleCalculateSingle : handleCalculateStack}
            disabled={
              isCalculating ||
              (mode === 'single' && !selectedType) ||
              (mode === 'stack' && stackTypes.length === 0)
            }
          >
            {isCalculating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Calculator className="mr-2 h-4 w-4" />
                Calculate Estimate
              </>
            )}
          </Button>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {mode === 'single' ? (
            // Single Estimate Results
            !estimate ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <DollarSign className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Select a Project Type</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Choose a transformation type and enter the project area to get an accurate cost estimate.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Total Cost Card */}
                <Card className="border-primary/50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle>{estimate.transformationName}</CardTitle>
                      <span className="text-sm text-muted-foreground">
                        {estimate.quantity.toLocaleString()} {estimate.unit} • {estimate.regionName}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CostRangeDisplay
                      range={estimate.totalCost}
                      label="Estimated Total Cost"
                      size="lg"
                      variant="expanded"
                    />
                  </CardContent>
                </Card>

                {/* Stats */}
                <StatGroup columns={3}>
                  <StatCard
                    title="Cost Per Unit"
                    value={formatCurrency(estimate.costPerUnit.mid)}
                    description={`per ${estimate.unit}`}
                  />
                  <StatCard
                    title="Timeline"
                    value={formatDaysRange(estimate.estimatedDays)}
                    description="estimated duration"
                  />
                  <StatCard
                    title="ROI"
                    value={`${Math.round(estimate.estimatedROI * 100)}%`}
                    description="value recovery"
                    variant={estimate.estimatedROI >= 0.7 ? 'success' : 'default'}
                  />
                </StatGroup>

                {/* Cost Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Cost Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CostBreakdownBar
                      segments={[
                        { label: 'Materials', value: estimate.materialCost.mid, color: '#3b82f6' },
                        { label: 'Labor', value: estimate.laborCost.mid, color: '#22c55e' },
                        { label: 'Permits', value: estimate.permitCost.mid, color: '#a855f7' },
                        { label: 'Contingency', value: estimate.contingency.mid, color: '#f59e0b' },
                      ]}
                      total={estimate.totalCost.mid}
                    />
                  </CardContent>
                </Card>

                {/* Line Items */}
                <Card>
                  <CardHeader
                    className="cursor-pointer"
                    onClick={() => setShowLineItems(!showLineItems)}
                  >
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>Detailed Line Items</span>
                      {showLineItems ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </CardTitle>
                  </CardHeader>
                  {showLineItems && (
                    <CardContent>
                      <div className="divide-y">
                        {estimate.lineItems.map((item) => (
                          <CostLineItem
                            key={item.id}
                            name={item.name}
                            description={item.description}
                            amount={item.totalCost}
                            quantity={{ value: item.quantity, unit: item.unit }}
                          />
                        ))}
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* ROI & Value Add */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <ROIIndicator
                    roi={estimate.estimatedROI}
                    valueAdd={estimate.estimatedValueAdd}
                  />
                  <Card>
                    <CardContent className="pt-6">
                      <h4 className="font-medium mb-2">Ready to visualize?</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        See how this transformation would look on your home.
                      </p>
                      <Button asChild className="w-full">
                        <Link href={`/projects/new?type=${estimate.transformationType}`}>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Start Transform
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <CostDisclaimer />
              </>
            )
          ) : (
            // Stack Estimate Results
            !stackEstimate ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Layers className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Build Your Project Stack</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Add multiple transformation types to see a combined timeline and cost estimate for your full renovation plan.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Stack Summary */}
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>Project Stack Summary</CardTitle>
                    <CardDescription>
                      {stackEstimate.phases.length} phases • ~{stackEstimate.totalDays.mid} days total
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CostRangeDisplay
                      range={stackEstimate.totalCost}
                      label="Total Investment"
                      size="lg"
                      variant="expanded"
                    />
                  </CardContent>
                </Card>

                {/* Timeline */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Project Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ProjectStackTimeline
                      phases={stackEstimate.phases.map((p) => ({
                        phaseNumber: p.phaseNumber,
                        transformationType: p.transformationType,
                        transformationName: p.transformationName,
                        startDay: p.startDay,
                        endDay: p.endDay,
                        cost: p.estimate.totalCost.mid,
                        cumulativeCost: p.cumulativeCost.mid,
                      }))}
                    />
                  </CardContent>
                </Card>

                {/* Stats */}
                <StatGroup columns={3}>
                  <StatCard
                    title="Total Duration"
                    value={formatDaysRange(stackEstimate.totalDays)}
                    description="estimated timeline"
                  />
                  <StatCard
                    title="Average ROI"
                    value={`${Math.round(stackEstimate.totalROI * 100)}%`}
                    description="value recovery"
                  />
                  <StatCard
                    title="Value Added"
                    value={formatCurrency(stackEstimate.totalValueAdd.mid, { compact: true })}
                    description="to home value"
                    variant="success"
                  />
                </StatGroup>

                <CostDisclaimer />
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
