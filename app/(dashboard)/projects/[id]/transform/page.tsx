'use client';

import * as React from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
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
  Settings2,
  Layers,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/ui/section-header';
import { ImageCompareSlider } from '@/components/compare/image-compare';
import { TransformationTypeSelector } from '@/components/transform/type-selector';
import { SeasonSelector, TimeOfDaySelector } from '@/components/visualization/settings';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { TRANSFORMATION_TYPES, SEASONS, TIME_OF_DAY, type TransformationTypeId } from '@/lib/constants';

// =============================================================================
// TYPES
// =============================================================================

interface StylePreset {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  preview_image_url?: string;
  isLocked?: boolean;
}

interface Project {
  id: string;
  name: string;
  original_image_url: string;
}

type Step = 'type' | 'style' | 'settings' | 'processing' | 'result';

// =============================================================================
// TRANSFORM PAGE
// =============================================================================

export default function ProjectTransformPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = params.id as string;
  const preselectedStyle = searchParams.get('style');
  const preselectedType = searchParams.get('type') as TransformationTypeId | null;

  // Project data
  const [project, setProject] = React.useState<Project | null>(null);
  const [isLoadingProject, setIsLoadingProject] = React.useState(true);

  // Step state
  const [currentStep, setCurrentStep] = React.useState<Step>('type');

  // Selection state
  const [selectedType, setSelectedType] = React.useState<TransformationTypeId | null>(preselectedType);
  const [selectedStyle, setSelectedStyle] = React.useState<string | null>(preselectedStyle);
  const [stylePresets, setStylePresets] = React.useState<StylePreset[]>([]);
  const [isLoadingStyles, setIsLoadingStyles] = React.useState(false);

  // Settings state
  const [strength, setStrength] = React.useState([0.75]);
  const [customPrompt, setCustomPrompt] = React.useState('');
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
  // FETCH STYLE PRESETS
  // =============================================================================

  React.useEffect(() => {
    async function loadStyles() {
      if (!selectedType) return;
      
      setIsLoadingStyles(true);
      try {
        const res = await fetch(`/api/presets?type=${selectedType}`);
        if (res.ok) {
          const data = await res.json();
          setStylePresets(data);
        }
      } catch (err) {
        console.error('Failed to load styles:', err);
      } finally {
        setIsLoadingStyles(false);
      }
    }
    loadStyles();
  }, [selectedType]);

  // =============================================================================
  // HANDLE TRANSFORMATION
  // =============================================================================

  const handleStartTransformation = async () => {
    if (!project || !selectedType) {
      toast.error({ title: 'Please select a transformation type' });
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

      const res = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          transformationType: selectedType,
          stylePresetSlug: selectedStyle,
          inputImageUrl: project.original_image_url,
          strength: strength[0],
          customPrompt: customPrompt.trim() || undefined,
          season,
          timeOfDay,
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
              setStatusMessage(`Processing... (${Math.round((attempts / maxAttempts) * 100)}%)`);
              await new Promise((resolve) => setTimeout(resolve, 3000));
              return poll();
            } else {
              throw new Error('Transformation timed out. Please check your project later.');
            }
          } catch (err) {
            throw err;
          }
        };

        await poll();
      };

      await pollForResult();
    } catch (err) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setCurrentStep('settings');
      toast.error({
        title: 'Transformation failed',
        description: err instanceof Error ? err.message : 'Please try again',
      });
    }
  };

  // =============================================================================
  // DOWNLOAD
  // =============================================================================

  const handleDownload = async () => {
    if (!resultUrl || !project) return;

    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}-${selectedType}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success({ title: 'Download started' });
    } catch {
      toast.error({ title: 'Download failed' });
    }
  };

  // =============================================================================
  // LOADING STATE
  // =============================================================================

  if (isLoadingProject) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!project) {
    return null;
  }

  // =============================================================================
  // RENDER STEPS
  // =============================================================================

  const renderTypeStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">What do you want to transform?</h2>
        <p className="text-muted-foreground mt-1">
          Select the type of transformation you want to apply
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <TransformationTypeSelector
                value={selectedType || undefined}
                onChange={(type) => {
                  setSelectedType(type);
                  setSelectedStyle(null);
                }}
                showCategories
                showDescriptions
                columns={3}
              />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader className="pb-3">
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
              <p className="text-sm text-muted-foreground mt-2 text-center">
                {project.name}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => setCurrentStep('style')} disabled={!selectedType}>
          Continue
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const renderStyleStep = () => {
    const typeConfig = selectedType ? TRANSFORMATION_TYPES[selectedType] : null;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setCurrentStep('type')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Choose a Style</h2>
            <p className="text-muted-foreground">
              Select a preset style or use AI auto-generation
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            {isLoadingStyles ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-video rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Auto option */}
                <button
                  onClick={() => setSelectedStyle(null)}
                  className={cn(
                    'w-full flex items-center gap-4 rounded-lg border p-4 transition-all text-left',
                    !selectedStyle
                      ? 'border-primary bg-primary/5 ring-2 ring-primary'
                      : 'hover:border-primary/50'
                  )}
                >
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Wand2 className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Auto / AI Generated</p>
                    <p className="text-sm text-muted-foreground">
                      Let AI choose the best {typeConfig?.name.toLowerCase()} style
                    </p>
                  </div>
                </button>

                {/* Style presets */}
                {stylePresets.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {stylePresets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => !preset.isLocked && setSelectedStyle(preset.slug)}
                        disabled={preset.isLocked}
                        className={cn(
                          'rounded-lg border overflow-hidden transition-all text-left',
                          selectedStyle === preset.slug
                            ? 'border-primary ring-2 ring-primary'
                            : 'hover:border-primary/50',
                          preset.isLocked && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <div className="aspect-video relative bg-muted">
                          {preset.preview_image_url ? (
                            <Image
                              src={preset.preview_image_url}
                              alt={preset.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Sparkles className="h-6 w-6 text-muted-foreground/50" />
                            </div>
                          )}
                        </div>
                        <div className="p-2">
                          <p className="text-sm font-medium truncate">{preset.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCurrentStep('type')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button onClick={() => setCurrentStep('settings')}>
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderSettingsStep = () => {
    const typeConfig = selectedType ? TRANSFORMATION_TYPES[selectedType] : null;
    const stylePreset = stylePresets.find((s) => s.slug === selectedStyle);

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setCurrentStep('style')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Fine-tune Settings</h2>
            <p className="text-muted-foreground">
              Adjust transformation settings before generating
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-primary" />
                  Transformation Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Transformation Strength</Label>
                    <span className="text-sm font-medium">{Math.round(strength[0] * 100)}%</span>
                  </div>
                  <Slider
                    value={strength}
                    onValueChange={setStrength}
                    min={0.3}
                    max={0.95}
                    step={0.05}
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower = subtle changes, Higher = dramatic transformation
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customPrompt">Custom Instructions (Optional)</Label>
                  <Textarea
                    id="customPrompt"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Add specific details... e.g., 'Use warm earth tones' or 'Modern minimalist style'"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Visualization Settings */}
            {(typeConfig?.category === 'landscaping' || typeConfig?.category === 'outdoor') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    Visualization Options
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Season</Label>
                    <SeasonSelector
                      value={season}
                      onChange={setSeason}
                      size="sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Time of Day</Label>
                    <TimeOfDaySelector
                      value={timeOfDay}
                      onChange={setTimeOfDay}
                      size="sm"
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video relative rounded-lg overflow-hidden mb-4">
                  <Image
                    src={project.original_image_url}
                    alt={project.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="font-medium">{typeConfig?.icon} {typeConfig?.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Style</dt>
                    <dd className="font-medium">{stylePreset?.name || 'AI Auto'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Strength</dt>
                    <dd className="font-medium">{Math.round(strength[0] * 100)}%</dd>
                  </div>
                  {season && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Season</dt>
                      <dd className="font-medium">{SEASONS[season].icon} {SEASONS[season].name}</dd>
                    </div>
                  )}
                </dl>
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
              Generate Transformation
            </Button>
          </div>
        </div>

        <div className="flex justify-start">
          <Button variant="outline" onClick={() => setCurrentStep('style')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
      </div>
    );
  };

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
          Here&apos;s your transformed home
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {resultUrl && (
            <ImageCompareSlider
              beforeSrc={project.original_image_url}
              afterSrc={resultUrl}
              beforeLabel="Original"
              afterLabel={TRANSFORMATION_TYPES[selectedType!]?.name || 'Transformed'}
            />
          )}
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
            setSelectedStyle(null);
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

  const steps = ['type', 'style', 'settings', 'result'] as const;
  const currentStepIndex = steps.indexOf(currentStep === 'processing' ? 'settings' : currentStep);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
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
          {steps.map((step, index) => (
            <React.Fragment key={step}>
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                  currentStepIndex === index
                    ? 'bg-primary text-primary-foreground'
                    : currentStepIndex > index
                    ? 'bg-green-500 text-white'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {currentStepIndex > index ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'h-1 w-12 rounded transition-colors',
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
      {currentStep === 'style' && renderStyleStep()}
      {currentStep === 'settings' && renderSettingsStep()}
      {currentStep === 'processing' && renderProcessingStep()}
      {currentStep === 'result' && renderResultStep()}
    </div>
  );
}
