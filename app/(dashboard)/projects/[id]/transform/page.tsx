'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Wand2,
  Loader2,
  Check,
  Download,
  RefreshCw,
  Sparkles,
  Ruler,
  Palette,
  DollarSign,
  Plus,
  Minus,
  Info,
  ChevronDown,
  ChevronUp,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/ui/section-header';
import { ImageCompareSlider } from '@/components/compare/image-compare';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/format';
import {
  TRANSFORMATION_TYPES,
  TRANSFORMATION_CATEGORIES,
  SEASONS,
  TIME_OF_DAY,
  ALL_TRANSFORMATION_CONFIGS,
  type TransformationTypeId,
} from '@/lib/constants';
import type { MaterialOption, FeatureOption, TransformationCategory } from '@/lib/constants/transformation-configs-part1';

// =============================================================================
// TYPES
// =============================================================================

interface Project {
  id: string;
  name: string;
  original_image_url: string;
}

type Step = 'type' | 'material' | 'customize' | 'review' | 'processing' | 'result';

interface SelectedFeature {
  id: string;
  quantity: number;
}

interface DimensionValues {
  width?: number;
  length?: number;
  height?: number;
  sqft?: number;
  linearFt?: number;
  quantity?: number;
}

// =============================================================================
// COST CALCULATOR
// =============================================================================

function calculateCosts(
  config: TransformationCategory | undefined,
  material: MaterialOption | undefined,
  dimensions: DimensionValues,
  selectedFeatures: SelectedFeature[],
  selectedColor: string | undefined
): { materialCost: { low: number; mid: number; high: number }; laborCost: { low: number; mid: number; high: number }; featureCost: { low: number; mid: number; high: number }; totalCost: { low: number; mid: number; high: number } } {
  if (!config || !material) {
    return {
      materialCost: { low: 0, mid: 0, high: 0 },
      laborCost: { low: 0, mid: 0, high: 0 },
      featureCost: { low: 0, mid: 0, high: 0 },
      totalCost: { low: 0, mid: 0, high: 0 },
    };
  }

  // Calculate base quantity
  let baseQuantity = 1;
  if (material.unit === 'sqft') {
    baseQuantity = dimensions.sqft || (dimensions.width && dimensions.length ? dimensions.width * dimensions.length : 0);
  } else if (material.unit === 'linear_ft') {
    baseQuantity = dimensions.linearFt || 0;
  } else if (material.unit === 'each') {
    baseQuantity = dimensions.quantity || 1;
  }

  // Material cost
  const materialCost = {
    low: material.pricePerUnit.low * baseQuantity,
    mid: material.pricePerUnit.mid * baseQuantity,
    high: material.pricePerUnit.high * baseQuantity,
  };

  // Labor is typically 40-60% of material cost
  const laborMultiplier = 0.5;
  const laborCost = {
    low: materialCost.low * laborMultiplier,
    mid: materialCost.mid * laborMultiplier,
    high: materialCost.high * laborMultiplier,
  };

  // Feature costs
  let featureCost = { low: 0, mid: 0, high: 0 };
  selectedFeatures.forEach((sf) => {
    const feature = config.features.find((f) => f.id === sf.id);
    if (feature) {
      let featureQty = sf.quantity;
      if (feature.unit === 'sqft') {
        featureQty = dimensions.sqft || baseQuantity;
      } else if (feature.unit === 'linear_ft') {
        // Perimeter calculation for railings etc
        featureQty = dimensions.width && dimensions.length 
          ? (dimensions.width * 2) + (dimensions.length * 2) 
          : sf.quantity;
      }
      featureCost.low += feature.pricePerUnit.low * featureQty;
      featureCost.mid += feature.pricePerUnit.mid * featureQty;
      featureCost.high += feature.pricePerUnit.high * featureQty;
    }
  });

  // Total
  const totalCost = {
    low: materialCost.low + laborCost.low + featureCost.low,
    mid: materialCost.mid + laborCost.mid + featureCost.mid,
    high: materialCost.high + laborCost.high + featureCost.high,
  };

  return { materialCost, laborCost, featureCost, totalCost };
}

// =============================================================================
// TRANSFORM PAGE COMPONENT
// =============================================================================

export default function ProjectTransformPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  // Project data
  const [project, setProject] = React.useState<Project | null>(null);
  const [isLoadingProject, setIsLoadingProject] = React.useState(true);

  // Step state
  const [currentStep, setCurrentStep] = React.useState<Step>('type');

  // Selection state
  const [selectedType, setSelectedType] = React.useState<TransformationTypeId | null>(null);
  const [selectedMaterial, setSelectedMaterial] = React.useState<string | null>(null);
  const [selectedColor, setSelectedColor] = React.useState<string | null>(null);
  const [selectedFeatures, setSelectedFeatures] = React.useState<SelectedFeature[]>([]);
  const [dimensions, setDimensions] = React.useState<DimensionValues>({});
  const [customPrompt, setCustomPrompt] = React.useState('');
  const [strength, setStrength] = React.useState([0.75]);
  const [season, setSeason] = React.useState<keyof typeof SEASONS | undefined>();
  const [timeOfDay, setTimeOfDay] = React.useState<keyof typeof TIME_OF_DAY | undefined>();

  // Processing state
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState('');

  // Result state
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [transformationId, setTransformationId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Derived state
  const config = selectedType ? ALL_TRANSFORMATION_CONFIGS[selectedType as keyof typeof ALL_TRANSFORMATION_CONFIGS] : undefined;
  const material = config?.materials?.find((m) => m.id === selectedMaterial);
  const costs = calculateCosts(config, material, dimensions, selectedFeatures, selectedColor || undefined);

  // =============================================================================
  // FETCH PROJECT
  // =============================================================================

  React.useEffect(() => {
    async function fetchProject() {
      setIsLoadingProject(true);
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        if (res.ok) {
          const data = await res.json();
          setProject(data);
        } else {
          router.push('/projects');
        }
      } catch (error) {
        console.error('Failed to fetch project:', error);
        router.push('/projects');
      } finally {
        setIsLoadingProject(false);
      }
    }

    if (projectId) {
      fetchProject();
    }
  }, [projectId, router]);

  // =============================================================================
  // SET DEFAULT DIMENSIONS WHEN CONFIG CHANGES
  // =============================================================================

  React.useEffect(() => {
    if (config?.dimensions) {
      const defaults: DimensionValues = {};
      if (config.dimensions.width) defaults.width = config.dimensions.width.default;
      if (config.dimensions.length) defaults.length = config.dimensions.length.default;
      if (config.dimensions.height) defaults.height = config.dimensions.height.default;
      if (config.dimensions.sqft) defaults.sqft = config.dimensions.sqft.default;
      if (config.dimensions.linearFt) defaults.linearFt = config.dimensions.linearFt.default;
      if (config.dimensions.quantity) defaults.quantity = config.dimensions.quantity.default;
      setDimensions(defaults);
    }
    // Reset selections when type changes
    setSelectedMaterial(null);
    setSelectedColor(null);
    setSelectedFeatures([]);
  }, [selectedType, config]);

  // =============================================================================
  // HANDLERS
  // =============================================================================

  const handleTypeSelect = (typeId: TransformationTypeId) => {
    setSelectedType(typeId);
    setCurrentStep('material');
  };

  const handleMaterialSelect = (materialId: string) => {
    setSelectedMaterial(materialId);
    const mat = config?.materials?.find((m) => m.id === materialId);
    if (mat?.colors?.length) {
      setSelectedColor(mat.colors[0]);
    }
  };

  const handleFeatureToggle = (featureId: string) => {
    setSelectedFeatures((prev) => {
      const existing = prev.find((f) => f.id === featureId);
      if (existing) {
        return prev.filter((f) => f.id !== featureId);
      }
      return [...prev, { id: featureId, quantity: 1 }];
    });
  };

  const handleDimensionChange = (key: keyof DimensionValues, value: number) => {
    setDimensions((prev) => ({ ...prev, [key]: value }));
  };

  const buildPrompt = (): string => {
    if (!config || !material) return '';

    const parts: string[] = [config.defaultPromptPrefix];

    // Material
    parts.push(`Use ${material.name} (${material.imageKeywords}).`);

    // Color
    if (selectedColor) {
      parts.push(`Color: ${selectedColor}.`);
    }

    // Dimensions
    if (dimensions.width && dimensions.length) {
      parts.push(`Dimensions: ${dimensions.width}ft x ${dimensions.length}ft.`);
    }
    if (dimensions.sqft) {
      parts.push(`Area: ${dimensions.sqft} square feet.`);
    }

    // Features
    const activeFeatures = selectedFeatures.map((sf) => {
      const f = config.features.find((feat) => feat.id === sf.id);
      return f?.name;
    }).filter(Boolean);

    if (activeFeatures.length > 0) {
      parts.push(`Include: ${activeFeatures.join(', ')}.`);
    }

    // Season/Time
    if (season) {
      parts.push(`Show in ${SEASONS[season].name} season.`);
    }
    if (timeOfDay) {
      parts.push(`Time of day: ${TIME_OF_DAY[timeOfDay].name}.`);
    }

    // Custom additions
    if (customPrompt.trim()) {
      parts.push(customPrompt.trim());
    }

    return parts.join(' ');
  };

  // =============================================================================
  // HANDLE TRANSFORMATION
  // =============================================================================

  const handleStartTransformation = async () => {
    if (!project || !selectedType || !selectedMaterial) {
      toast.error({ title: 'Please complete all selections' });
      return;
    }

    setIsProcessing(true);
    setCurrentStep('processing');
    setProgress(0);
    setError(null);
    setStatusMessage('Starting transformation...');

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 2, 90));
    }, 500);

    try {
      setStatusMessage('Sending to AI...');

      const generatedPrompt = buildPrompt();

      const res = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          transformationType: selectedType,
          inputImageUrl: project.original_image_url,
          strength: strength[0],
          customPrompt: generatedPrompt,
          season,
          timeOfDay,
          // Additional metadata
          metadata: {
            material: selectedMaterial,
            color: selectedColor,
            dimensions,
            features: selectedFeatures,
            estimatedCost: costs.totalCost,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to start transformation');
      }

      const data = await res.json();
      setTransformationId(data.transformationId);

      // Check for immediate result (cached)
      if (data.outputUrl) {
        clearInterval(progressInterval);
        setProgress(100);
        setResultUrl(data.outputUrl);
        setCurrentStep('result');
        setIsProcessing(false);
        toast.success({ title: 'Transformation complete!', description: 'Loaded from cache' });
        return;
      }

      // Poll for result
      setStatusMessage('AI is transforming your home...');
      const requestId = data.requestId || data.transformationId;

      const pollForResult = async () => {
        const maxAttempts = 60;
        let attempts = 0;

        const poll = async (): Promise<void> => {
          attempts++;

          try {
            const statusRes = await fetch(`/api/transformations/${requestId}/status`);
            const statusData = await statusRes.json();

            if (statusData.status === 'completed' && statusData.outputUrl) {
              clearInterval(progressInterval);
              setProgress(100);
              setResultUrl(statusData.outputUrl);
              setCurrentStep('result');
              setIsProcessing(false);
              toast.success({ title: 'Transformation complete!' });
              return;
            }

            if (statusData.status === 'failed') {
              throw new Error(statusData.error || 'Transformation failed');
            }

            if (attempts < maxAttempts) {
              setTimeout(poll, 2000);
            } else {
              throw new Error('Transformation timed out');
            }
          } catch (err) {
            clearInterval(progressInterval);
            setError(err instanceof Error ? err.message : 'Unknown error');
            setCurrentStep('review');
            setIsProcessing(false);
          }
        };

        poll();
      };

      pollForResult();
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Failed to start transformation');
      setCurrentStep('review');
      setIsProcessing(false);
      toast.error({ title: 'Transformation failed', description: err instanceof Error ? err.message : undefined });
    }
  };

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project?.name || 'transformation'}-${selectedType}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error({ title: 'Download failed' });
    }
  };

  // =============================================================================
  // LOADING STATE
  // =============================================================================

  if (isLoadingProject) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!project) {
    return null;
  }

  // =============================================================================
  // STEP 1: TYPE SELECTION
  // =============================================================================

  const renderTypeStep = () => {
    const categories = Object.entries(TRANSFORMATION_CATEGORIES);

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">What do you want to transform?</h2>
          <p className="text-muted-foreground">Select the type of transformation you want to apply</p>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          <div className="space-y-6">
            {categories.map(([categoryId, category]) => {
              const types = Object.entries(TRANSFORMATION_TYPES).filter(
                ([_, t]) => t.category === categoryId
              );

              if (types.length === 0) return null;

              return (
                <Card key={categoryId}>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <span>{category.icon}</span>
                      {category.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {types.map(([typeId, type]) => (
                        <button
                          key={typeId}
                          onClick={() => handleTypeSelect(typeId as TransformationTypeId)}
                          className={cn(
                            'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all hover:border-primary hover:bg-primary/5',
                            selectedType === typeId
                              ? 'border-primary bg-primary/10'
                              : 'border-border'
                          )}
                        >
                          <span className="text-2xl">{type.icon}</span>
                          <span className="font-medium text-sm">{type.name}</span>
                          <span className="text-xs text-muted-foreground text-center line-clamp-2">
                            {type.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Preview sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video relative rounded-lg overflow-hidden">
                  <Image
                    src={project.original_image_url}
                    alt={project.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2 text-center">{project.name}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // =============================================================================
  // STEP 2: MATERIAL SELECTION
  // =============================================================================

  const renderMaterialStep = () => {
    if (!config || !config.materials) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No material options available for this transformation type.</p>
          <Button onClick={() => setCurrentStep('customize')} className="mt-4">
            Continue to Customize
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Choose Your Material</h2>
          <p className="text-muted-foreground">
            Select the material for your {TRANSFORMATION_TYPES[selectedType!]?.name.toLowerCase()}
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_350px] gap-6">
          {/* Material options */}
          <div className="grid sm:grid-cols-2 gap-4">
            {config.materials.map((mat) => (
              <Card
                key={mat.id}
                className={cn(
                  'cursor-pointer transition-all hover:border-primary',
                  selectedMaterial === mat.id && 'border-primary ring-2 ring-primary'
                )}
                onClick={() => handleMaterialSelect(mat.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{mat.name}</CardTitle>
                    {selectedMaterial === mat.id && (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <CardDescription>{mat.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Price */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Price Range</span>
                    <span className="font-medium">
                      ${mat.pricePerUnit.low} - ${mat.pricePerUnit.high}/{mat.unit === 'sqft' ? 'sq ft' : mat.unit === 'linear_ft' ? 'lin ft' : 'each'}
                    </span>
                  </div>

                  {/* Lifespan */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Lifespan
                    </span>
                    <span>{mat.lifespan}</span>
                  </div>

                  {/* Maintenance */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Wrench className="h-3 w-3" /> Maintenance
                    </span>
                    <Badge variant={mat.maintenance === 'Low' ? 'default' : mat.maintenance === 'Medium' ? 'secondary' : 'destructive'}>
                      {mat.maintenance}
                    </Badge>
                  </div>

                  {/* Colors preview */}
                  <div className="flex flex-wrap gap-1">
                    {mat.colors.slice(0, 5).map((color) => (
                      <Badge key={color} variant="outline" className="text-xs">
                        {color}
                      </Badge>
                    ))}
                    {mat.colors.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{mat.colors.length - 5} more
                      </Badge>
                    )}
                  </div>

                  {/* Pros/Cons */}
                  <div className="pt-2 border-t space-y-2">
                    <div className="space-y-1">
                      {mat.pros.slice(0, 2).map((pro) => (
                        <div key={pro} className="flex items-center gap-1 text-xs text-green-600">
                          <Check className="h-3 w-3" />
                          {pro}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      {mat.cons.slice(0, 1).map((con) => (
                        <div key={con} className="flex items-center gap-1 text-xs text-red-500">
                          <XCircle className="h-3 w-3" />
                          {con}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selection summary */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Your Selection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video relative rounded-lg overflow-hidden">
                  <Image
                    src={project.original_image_url}
                    alt={project.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <Separator />

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="font-medium">
                      {TRANSFORMATION_TYPES[selectedType!]?.icon} {TRANSFORMATION_TYPES[selectedType!]?.name}
                    </dd>
                  </div>
                  {material && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Material</dt>
                      <dd className="font-medium">{material.name}</dd>
                    </div>
                  )}
                </dl>

                {material && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium mb-2">Starting Estimate</p>
                      <p className="text-2xl font-bold text-primary">
                        {formatCurrency(costs.totalCost.mid)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Range: {formatCurrency(costs.totalCost.low)} - {formatCurrency(costs.totalCost.high)}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Button
              className="w-full"
              disabled={!selectedMaterial}
              onClick={() => setCurrentStep('customize')}
            >
              Continue to Customize
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setCurrentStep('type')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Continue in Part 2...
  // =============================================================================
  // STEP 3: CUSTOMIZE (Dimensions, Colors, Features)
  // =============================================================================

  const renderCustomizeStep = () => {
    if (!config || !material) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Please select a material first.</p>
          <Button onClick={() => setCurrentStep('material')} className="mt-4">
            Back to Materials
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Customize Your {config.name}</h2>
          <p className="text-muted-foreground">
            Set dimensions, choose colors, and add features
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_350px] gap-6">
          <div className="space-y-6">
            {/* Dimensions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Ruler className="h-5 w-5" />
                  Dimensions
                </CardTitle>
                <CardDescription>Enter the size of your project</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                {config.dimensions.width && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.width.label} ({config.dimensions.width.unit})</Label>
                    <Input
                      type="number"
                      min={config.dimensions.width.min}
                      max={config.dimensions.width.max}
                      value={dimensions.width || ''}
                      onChange={(e) => handleDimensionChange('width', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      {config.dimensions.width.min} - {config.dimensions.width.max} {config.dimensions.width.unit}
                    </p>
                  </div>
                )}

                {config.dimensions.length && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.length.label} ({config.dimensions.length.unit})</Label>
                    <Input
                      type="number"
                      min={config.dimensions.length.min}
                      max={config.dimensions.length.max}
                      value={dimensions.length || ''}
                      onChange={(e) => handleDimensionChange('length', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      {config.dimensions.length.min} - {config.dimensions.length.max} {config.dimensions.length.unit}
                    </p>
                  </div>
                )}

                {config.dimensions.height && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.height.label} ({config.dimensions.height.unit})</Label>
                    <Input
                      type="number"
                      min={config.dimensions.height.min}
                      max={config.dimensions.height.max}
                      value={dimensions.height || ''}
                      onChange={(e) => handleDimensionChange('height', Number(e.target.value))}
                    />
                  </div>
                )}

                {config.dimensions.sqft && !config.dimensions.width && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.sqft.label}</Label>
                    <Input
                      type="number"
                      min={config.dimensions.sqft.min}
                      max={config.dimensions.sqft.max}
                      value={dimensions.sqft || ''}
                      onChange={(e) => handleDimensionChange('sqft', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      {config.dimensions.sqft.min} - {config.dimensions.sqft.max} sq ft
                    </p>
                  </div>
                )}

                {config.dimensions.linearFt && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.linearFt.label}</Label>
                    <Input
                      type="number"
                      min={config.dimensions.linearFt.min}
                      max={config.dimensions.linearFt.max}
                      value={dimensions.linearFt || ''}
                      onChange={(e) => handleDimensionChange('linearFt', Number(e.target.value))}
                    />
                  </div>
                )}

                {config.dimensions.quantity && (
                  <div className="space-y-2">
                    <Label>{config.dimensions.quantity.label}</Label>
                    <Input
                      type="number"
                      min={config.dimensions.quantity.min}
                      max={config.dimensions.quantity.max}
                      value={dimensions.quantity || ''}
                      onChange={(e) => handleDimensionChange('quantity', Number(e.target.value))}
                    />
                  </div>
                )}

                {/* Calculated area */}
                {dimensions.width && dimensions.length && (
                  <div className="sm:col-span-2 p-3 bg-muted rounded-lg">
                    <p className="text-sm">
                      <span className="text-muted-foreground">Calculated Area: </span>
                      <span className="font-bold">{dimensions.width * dimensions.length} sq ft</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Color Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Palette className="h-5 w-5" />
                  Color / Finish
                </CardTitle>
                <CardDescription>Choose your preferred color for {material.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {material.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        'p-3 rounded-lg border-2 text-sm font-medium transition-all hover:border-primary',
                        selectedColor === color
                          ? 'border-primary bg-primary/10'
                          : 'border-border'
                      )}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Features / Add-ons */}
            {config.features.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Plus className="h-5 w-5" />
                    Add-on Features
                  </CardTitle>
                  <CardDescription>Enhance your project with additional features</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {config.features.map((feature) => {
                      const isSelected = selectedFeatures.some((f) => f.id === feature.id);
                      return (
                        <div
                          key={feature.id}
                          className={cn(
                            'flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all',
                            isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                          )}
                          onClick={() => handleFeatureToggle(feature.id)}
                        >
                          <div className="flex-1">
                            <p className="font-medium">{feature.name}</p>
                            <p className="text-sm text-muted-foreground">{feature.description}</p>
                          </div>
                          <div className="text-right ml-4">
                            <p className="font-medium">
                              +${feature.pricePerUnit.mid}/{feature.unit === 'sqft' ? 'sq ft' : feature.unit === 'linear_ft' ? 'lin ft' : feature.unit === 'flat' ? 'flat' : 'each'}
                            </p>
                            {isSelected && (
                              <Badge className="mt-1">Selected</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Visualization Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Visualization Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Season</Label>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(SEASONS).map(([key, s]) => (
                      <button
                        key={key}
                        onClick={() => setSeason(season === key ? undefined : key as keyof typeof SEASONS)}
                        className={cn(
                          'px-3 py-2 rounded-lg border text-sm transition-all',
                          season === key ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                        )}
                      >
                        {s.icon} {s.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Time of Day</Label>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(TIME_OF_DAY).map(([key, t]) => (
                      <button
                        key={key}
                        onClick={() => setTimeOfDay(timeOfDay === key ? undefined : key as keyof typeof TIME_OF_DAY)}
                        className={cn(
                          'px-3 py-2 rounded-lg border text-sm transition-all',
                          timeOfDay === key ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                        )}
                      >
                        {t.icon} {t.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Transformation Strength: {Math.round(strength[0] * 100)}%</Label>
                  <Slider
                    value={strength}
                    onValueChange={setStrength}
                    min={0.3}
                    max={1}
                    step={0.05}
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower = subtle changes, Higher = dramatic transformation
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Additional Instructions (Optional)</Label>
                  <Textarea
                    placeholder="Any specific details you want to include..."
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cost Summary Sidebar */}
          <div className="space-y-4">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cost Estimate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video relative rounded-lg overflow-hidden">
                  <Image
                    src={project.original_image_url}
                    alt={project.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <Separator />

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="font-medium">{TRANSFORMATION_TYPES[selectedType!]?.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Material</dt>
                    <dd className="font-medium">{material.name}</dd>
                  </div>
                  {selectedColor && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Color</dt>
                      <dd className="font-medium">{selectedColor}</dd>
                    </div>
                  )}
                  {dimensions.width && dimensions.length && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Size</dt>
                      <dd className="font-medium">{dimensions.width}' x {dimensions.length}' ({dimensions.width * dimensions.length} sq ft)</dd>
                    </div>
                  )}
                  {selectedFeatures.length > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Add-ons</dt>
                      <dd className="font-medium">{selectedFeatures.length} selected</dd>
                    </div>
                  )}
                </dl>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Materials</span>
                    <span>{formatCurrency(costs.materialCost.mid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Labor</span>
                    <span>{formatCurrency(costs.laborCost.mid)}</span>
                  </div>
                  {costs.featureCost.mid > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span>{formatCurrency(costs.featureCost.mid)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold">Estimated Total</span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(costs.totalCost.mid)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground text-right">
                    Range: {formatCurrency(costs.totalCost.low)} - {formatCurrency(costs.totalCost.high)}
                  </p>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-xs text-amber-800 dark:text-amber-200">
                  <Info className="h-4 w-4 inline mr-1" />
                  Estimates are for planning only. Get contractor quotes for accurate pricing.
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full"
              size="lg"
              onClick={() => setCurrentStep('review')}
            >
              Review & Generate
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setCurrentStep('material')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Materials
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // =============================================================================
  // STEP 4: REVIEW & GENERATE
  // =============================================================================

  const renderReviewStep = () => {
    if (!config || !material) {
      return null;
    }

    const generatedPrompt = buildPrompt();

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Review & Generate</h2>
          <p className="text-muted-foreground">
            Confirm your selections and generate the visualization
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Project Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-video relative rounded-lg overflow-hidden">
                <Image
                  src={project.original_image_url}
                  alt={project.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                  <p className="text-white font-semibold">{project.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">Transformation</p>
                  <p className="font-medium">{TRANSFORMATION_TYPES[selectedType!]?.icon} {TRANSFORMATION_TYPES[selectedType!]?.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Material</p>
                  <p className="font-medium">{material.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Color</p>
                  <p className="font-medium">{selectedColor || 'Default'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Size</p>
                  <p className="font-medium">
                    {dimensions.width && dimensions.length
                      ? `${dimensions.width}' x ${dimensions.length}' (${dimensions.width * dimensions.length} sq ft)`
                      : dimensions.sqft
                      ? `${dimensions.sqft} sq ft`
                      : dimensions.linearFt
                      ? `${dimensions.linearFt} linear ft`
                      : dimensions.quantity
                      ? `${dimensions.quantity} units`
                      : 'Not specified'}
                  </p>
                </div>
              </div>

              {selectedFeatures.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Add-on Features</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedFeatures.map((sf) => {
                      const feature = config.features.find((f) => f.id === sf.id);
                      return feature ? (
                        <Badge key={sf.id} variant="secondary">{feature.name}</Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {(season || timeOfDay) && (
                <div className="flex gap-4">
                  {season && (
                    <div>
                      <p className="text-sm text-muted-foreground">Season</p>
                      <p className="font-medium">{SEASONS[season].icon} {SEASONS[season].name}</p>
                    </div>
                  )}
                  {timeOfDay && (
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-medium">{TIME_OF_DAY[timeOfDay].icon} {TIME_OF_DAY[timeOfDay].name}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cost & Generate */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cost Estimate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Materials</span>
                    <span>{formatCurrency(costs.materialCost.mid)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Labor</span>
                    <span>{formatCurrency(costs.laborCost.mid)}</span>
                  </div>
                  {costs.featureCost.mid > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span>{formatCurrency(costs.featureCost.mid)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between">
                    <span className="font-semibold">Total Estimate</span>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{formatCurrency(costs.totalCost.mid)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(costs.totalCost.low)} - {formatCurrency(costs.totalCost.high)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI Prompt Preview</CardTitle>
                <CardDescription>This is what the AI will use to generate your visualization</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm bg-muted p-3 rounded-lg">{generatedPrompt}</p>
              </CardContent>
            </Card>

            {error && (
              <Card className="border-destructive">
                <CardContent className="pt-4">
                  <p className="text-sm text-destructive">{error}</p>
                </CardContent>
              </Card>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={handleStartTransformation}
            >
              <Wand2 className="mr-2 h-5 w-5" />
              Generate Visualization
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setCurrentStep('customize')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Customize
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // =============================================================================
  // PROCESSING & RESULT STEPS
  // =============================================================================

  const renderProcessingStep = () => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-6 relative">
        <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
        </div>
        <Sparkles className="absolute -right-2 -top-2 h-8 w-8 text-primary animate-pulse" />
      </div>

      <h2 className="text-2xl font-bold mb-2">Transforming Your Home</h2>
      <p className="text-muted-foreground mb-6">{statusMessage}</p>

      <div className="w-full max-w-xs space-y-2">
        <Progress value={progress} />
        <p className="text-sm text-muted-foreground">{progress}% complete</p>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        This usually takes 30-60 seconds. Please don&apos;t close this page.
      </p>
    </div>
  );

  const renderResultStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-green-600 mb-2">
          <Check className="h-6 w-6" />
          <h2 className="text-2xl font-bold">Transformation Complete!</h2>
        </div>
        <p className="text-muted-foreground">
          Here&apos;s your transformed home with {material?.name}
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {resultUrl && (
            <ImageCompareSlider
              beforeSrc={project.original_image_url}
              afterSrc={resultUrl}
              beforeLabel="Original"
              afterLabel={`${TRANSFORMATION_TYPES[selectedType!]?.name} - ${material?.name}`}
            />
          )}
        </CardContent>
      </Card>

      {/* Cost summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Material</p>
              <p className="font-semibold">{material?.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Color</p>
              <p className="font-semibold">{selectedColor || 'Default'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estimated Cost</p>
              <p className="font-semibold text-primary">{formatCurrency(costs.totalCost.mid)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download Result
        </Button>
        <Button variant="outline" asChild>
          <Link href={`/projects/${projectId}`}>
            View Project
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setCurrentStep('type');
            setResultUrl(null);
            setError(null);
            setSelectedType(null);
            setSelectedMaterial(null);
            setSelectedColor(null);
            setSelectedFeatures([]);
          }}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          New Transformation
        </Button>
      </div>
    </div>
  );

  // =============================================================================
  // MAIN RENDER
  // =============================================================================

  const steps: Step[] = ['type', 'material', 'customize', 'review', 'result'];
  const stepLabels = ['Type', 'Material', 'Customize', 'Review', 'Result'];
  const currentStepIndex = steps.indexOf(currentStep === 'processing' ? 'review' : currentStep);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PageHeader
        title="Transform"
        description={project.name}
        breadcrumbs={[
          { label: 'Projects', href: '/projects' },
          { label: project.name, href: `/projects/${projectId}` },
          { label: 'Transform' },
        ]}
      />

      {/* Progress indicator */}
      {currentStep !== 'processing' && (
        <div className="flex items-center justify-center gap-2">
          {steps.filter(s => s !== 'result' || currentStep === 'result').map((step, index) => (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    currentStepIndex === index
                      ? 'bg-primary text-primary-foreground'
                      : currentStepIndex > index
                      ? 'bg-green-500 text-white'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {currentStepIndex > index ? <Check className="h-5 w-5" /> : index + 1}
                </div>
                <span className="text-xs mt-1 text-muted-foreground">{stepLabels[index]}</span>
              </div>
              {index < steps.length - 2 && (
                <div
                  className={cn(
                    'h-1 w-12 rounded transition-colors mb-5',
                    currentStepIndex > index ? 'bg-green-500' : 'bg-muted'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Step content */}
      {currentStep === 'type' && renderTypeStep()}
      {currentStep === 'material' && renderMaterialStep()}
      {currentStep === 'customize' && renderCustomizeStep()}
      {currentStep === 'review' && renderReviewStep()}
      {currentStep === 'processing' && renderProcessingStep()}
      {currentStep === 'result' && renderResultStep()}
    </div>
  );
}
