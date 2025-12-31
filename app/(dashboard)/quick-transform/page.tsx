'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Wand2,
  Loader2,
  Check,
  Upload,
  ImagePlus,
  Sparkles,
  Palette,
  DollarSign,
  ChevronRight,
  X,
  Download,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ImageCompareSlider } from '@/components/compare/image-compare';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getStyleById, ALL_STYLES, type StyleData } from '@/lib/data/styles';

// =============================================================================
// TYPES
// =============================================================================

type Step = 'select-image' | 'confirm' | 'processing' | 'result';

interface ExistingProject {
  id: string;
  name: string;
  original_image_url: string;
}

// =============================================================================
// QUICK TRANSFORM PAGE
// =============================================================================

export default function QuickTransformPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const styleSlug = searchParams.get('style');

  // State
  const [style, setStyle] = React.useState<StyleData | null>(null);
  const [step, setStep] = React.useState<Step>('select-image');
  const [existingProjects, setExistingProjects] = React.useState<ExistingProject[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(true);
  const [selectedProject, setSelectedProject] = React.useState<ExistingProject | null>(null);
  const [uploadedImage, setUploadedImage] = React.useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  // Processing state
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState('');

  // Result state
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [projectId, setProjectId] = React.useState<string | null>(null);
  const [transformationId, setTransformationId] = React.useState<string | null>(null);

  // =============================================================================
  // LOAD STYLE AND PROJECTS
  // =============================================================================

  React.useEffect(() => {
    if (styleSlug) {
      const foundStyle = getStyleById(styleSlug);
      if (foundStyle) {
        setStyle(foundStyle);
      } else {
        toast.error({ title: 'Style not found' });
        router.push('/styles');
      }
    } else {
      router.push('/styles');
    }
  }, [styleSlug, router]);

  React.useEffect(() => {
    async function loadProjects() {
      try {
        const res = await fetch('/api/projects?limit=10');
        if (res.ok) {
          const data = await res.json();
          setExistingProjects(data.projects || []);
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setIsLoadingProjects(false);
      }
    }
    loadProjects();
  }, []);

  // =============================================================================
  // HANDLERS
  // =============================================================================

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error({ title: 'Please select an image file' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error({ title: 'Image must be less than 10MB' });
      return;
    }

    setUploadedFile(file);
    setSelectedProject(null);

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectProject = (project: ExistingProject) => {
    setSelectedProject(project);
    setUploadedImage(null);
    setUploadedFile(null);
  };

  const handleContinue = () => {
    if (!selectedProject && !uploadedImage) {
      toast.error({ title: 'Please select or upload an image' });
      return;
    }
    setStep('confirm');
  };

  const buildStylePrompt = (): string => {
    if (!style) return '';

    const parts: string[] = [];

    // Base transformation instruction
    parts.push(`Transform this home to have a ${style.name} style.`);

    // Style description
    parts.push(style.description);

    // Key characteristics
    if (style.aesthetic) {
      parts.push(`The aesthetic should be ${style.aesthetic}.`);
    }

    // Color guidance
    if (style.colorPalette.length > 0) {
      const colors = style.colorPalette.slice(0, 3).map(c => c.name).join(', ');
      parts.push(`Use colors like ${colors}.`);
    }

    // Material guidance for exterior
    if (style.category === 'exterior' && style.compatibleMaterials.length > 0) {
      const materials = style.compatibleMaterials.slice(0, 2).join(' and ');
      parts.push(`Use materials like ${materials}.`);
    }

    // Tips as additional guidance
    if (style.tips.length > 0) {
      parts.push(style.tips[0]);
    }

    return parts.join(' ');
  };

  const handleGenerate = async () => {
    if (!style) return;

    setIsProcessing(true);
    setStep('processing');
    setProgress(0);
    setStatusMessage('Preparing transformation...');

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 2, 90));
    }, 500);

    try {
      let currentProjectId = selectedProject?.id;
      let imageUrl = selectedProject?.original_image_url;

      // If uploading new image, create project first
      if (uploadedFile && !selectedProject) {
        setStatusMessage('Uploading image...');

        const formData = new FormData();
        formData.append('file', uploadedFile);
        formData.append('name', `${style.name} Transform`);

        const uploadRes = await fetch('/api/projects/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || 'Failed to upload image');
        }

        const uploadData = await uploadRes.json();
        currentProjectId = uploadData.projectId;
        imageUrl = uploadData.imageUrl;
        setProjectId(currentProjectId);
      } else {
        setProjectId(currentProjectId || null);
      }

      if (!currentProjectId || !imageUrl) {
        throw new Error('No image available');
      }

      // Generate transformation
      setStatusMessage('AI is transforming your home...');

      const prompt = buildStylePrompt();

      // Determine transformation type based on style category
      const transformationType = style.category === 'exterior' 
        ? 'siding' 
        : style.category === 'interior'
        ? 'living_room'
        : style.category === 'outdoor'
        ? 'deck'
        : 'landscaping';

      const res = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: currentProjectId,
          transformationType,
          inputImageUrl: imageUrl,
          strength: 0.8,
          customPrompt: prompt,
          metadata: {
            styleId: style.id,
            styleName: style.name,
            quickTransform: true,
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
        setStep('result');
        setIsProcessing(false);
        toast.success({ title: 'Transformation complete!' });
        return;
      }

      // Poll for result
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
              setStep('result');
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
            setIsProcessing(false);
            setStep('confirm');
            toast.error({ 
              title: 'Transformation failed', 
              description: err instanceof Error ? err.message : 'Unknown error' 
            });
          }
        };

        poll();
      };

      pollForResult();
    } catch (err) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      setStep('confirm');
      toast.error({ 
        title: 'Transformation failed', 
        description: err instanceof Error ? err.message : 'Unknown error' 
      });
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
      a.download = `${style?.slug || 'transform'}-result.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error({ title: 'Download failed' });
    }
  };

  const handleStartOver = () => {
    setStep('select-image');
    setSelectedProject(null);
    setUploadedImage(null);
    setUploadedFile(null);
    setResultUrl(null);
    setProgress(0);
  };

  // =============================================================================
  // LOADING STATE
  // =============================================================================

  if (!style) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // =============================================================================
  // STEP 1: SELECT IMAGE
  // =============================================================================

  const renderSelectImageStep = () => (
    <div className="space-y-6">
      {/* Style Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="relative w-full sm:w-48 aspect-video rounded-lg overflow-hidden shrink-0">
              <Image
                src={style.imageUrl}
                alt={style.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1">
              <Badge className="mb-2 capitalize">{style.category}</Badge>
              <h2 className="text-xl font-bold mb-2">{style.name}</h2>
              <p className="text-muted-foreground mb-3">{style.description}</p>
              <div className="flex items-center gap-4">
                <div className="flex gap-1">
                  {style.colorPalette.slice(0, 5).map(color => (
                    <div
                      key={color.hex}
                      className="h-5 w-5 rounded-full border border-border"
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
                <CostBadge impact={style.costImpact} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Image Selection */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload New */}
        <Card className={cn(
          'cursor-pointer transition-all',
          uploadedImage && 'ring-2 ring-primary'
        )}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Upload className="h-5 w-5" />
              Upload New Photo
            </CardTitle>
            <CardDescription>Upload a photo of your home to transform</CardDescription>
          </CardHeader>
          <CardContent>
            {uploadedImage ? (
              <div className="relative aspect-video rounded-lg overflow-hidden">
                <Image
                  src={uploadedImage}
                  alt="Uploaded"
                  fill
                  className="object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => {
                    setUploadedImage(null);
                    setUploadedFile(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center aspect-video rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 cursor-pointer transition-colors">
                <ImagePlus className="h-10 w-10 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Click to upload</span>
                <span className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </label>
            )}
          </CardContent>
        </Card>

        {/* Select Existing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ImagePlus className="h-5 w-5" />
              Use Existing Project
            </CardTitle>
            <CardDescription>Select from your existing projects</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingProjects ? (
              <div className="flex items-center justify-center aspect-video">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : existingProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center aspect-video text-center">
                <p className="text-muted-foreground mb-2">No existing projects</p>
                <p className="text-sm text-muted-foreground">Upload a new photo to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-[250px] overflow-y-auto">
                {existingProjects.map(project => (
                  <button
                    key={project.id}
                    onClick={() => handleSelectProject(project)}
                    className={cn(
                      'relative aspect-video rounded-lg overflow-hidden border-2 transition-all',
                      selectedProject?.id === project.id
                        ? 'border-primary ring-2 ring-primary'
                        : 'border-transparent hover:border-primary/50'
                    )}
                  >
                    <Image
                      src={project.original_image_url}
                      alt={project.name}
                      fill
                      className="object-cover"
                    />
                    {selectedProject?.id === project.id && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <Check className="h-8 w-8 text-primary" />
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                      <p className="text-white text-xs truncate">{project.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Continue Button */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/styles">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Styles
          </Link>
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedProject && !uploadedImage}
        >
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  // =============================================================================
  // STEP 2: CONFIRM
  // =============================================================================

  const renderConfirmStep = () => {
    const imageUrl = selectedProject?.original_image_url || uploadedImage;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Ready to Transform</h2>
          <p className="text-muted-foreground">
            Your home will be transformed to {style.name} style
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Before */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Your Home</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video rounded-lg overflow-hidden">
                {imageUrl && (
                  <Image
                    src={imageUrl}
                    alt="Your home"
                    fill
                    className="object-cover"
                  />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Style */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{style.name} Style</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video rounded-lg overflow-hidden">
                <Image
                  src={style.imageUrl}
                  alt={style.name}
                  fill
                  className="object-cover"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Style Details */}
        <Card>
          <CardContent className="p-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Style</p>
                <p className="font-medium">{style.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Category</p>
                <p className="font-medium capitalize">{style.category}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Cost Impact</p>
                <CostBadge impact={style.costImpact} />
              </div>
            </div>
            <Separator className="my-4" />
            <div>
              <p className="text-sm text-muted-foreground mb-2">Color Palette</p>
              <div className="flex flex-wrap gap-2">
                {style.colorPalette.map(color => (
                  <div key={color.hex} className="flex items-center gap-2">
                    <div
                      className="h-5 w-5 rounded-full border border-border"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="text-sm">{color.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setStep('select-image')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button onClick={handleGenerate} size="lg">
            <Wand2 className="mr-2 h-5 w-5" />
            Transform My Home
          </Button>
        </div>
      </div>
    );
  };

  // =============================================================================
  // STEP 3: PROCESSING
  // =============================================================================

  const renderProcessingStep = () => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-6 relative">
        <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
        </div>
        <Sparkles className="absolute -right-2 -top-2 h-8 w-8 text-primary animate-pulse" />
      </div>

      <h2 className="text-2xl font-bold mb-2">Transforming to {style.name}</h2>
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

  // =============================================================================
  // STEP 4: RESULT
  // =============================================================================

  const renderResultStep = () => {
    const beforeUrl = selectedProject?.original_image_url || uploadedImage;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-green-600 mb-2">
            <Check className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Transformation Complete!</h2>
          </div>
          <p className="text-muted-foreground">
            Your home has been transformed to {style.name} style
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            {resultUrl && beforeUrl && (
              <ImageCompareSlider
                beforeSrc={beforeUrl}
                afterSrc={resultUrl}
                beforeLabel="Original"
                afterLabel={style.name}
              />
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3 justify-center">
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download Result
          </Button>
          {projectId && (
            <Button variant="outline" asChild>
              <Link href={`/projects/${projectId}`}>
                View Project
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={handleStartOver}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Another Style
          </Button>
        </div>
      </div>
    );
  };

  // =============================================================================
  // MAIN RENDER
  // =============================================================================

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Quick Transform</h1>
        <p className="text-muted-foreground">
          One-click transformation using {style.name} style
        </p>
      </div>

      {/* Progress Steps */}
      {step !== 'processing' && (
        <div className="flex items-center justify-center gap-2">
          {['select-image', 'confirm', 'result'].map((s, i) => (
            <React.Fragment key={s}>
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                  step === s
                    ? 'bg-primary text-primary-foreground'
                    : ['confirm', 'result'].indexOf(step) > ['select-image', 'confirm', 'result'].indexOf(s)
                    ? 'bg-green-500 text-white'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {['confirm', 'result'].indexOf(step) > ['select-image', 'confirm', 'result'].indexOf(s) 
                  ? <Check className="h-4 w-4" /> 
                  : i + 1}
              </div>
              {i < 2 && (
                <div
                  className={cn(
                    'h-1 w-12 rounded transition-colors',
                    ['confirm', 'result'].indexOf(step) > i ? 'bg-green-500' : 'bg-muted'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Step Content */}
      {step === 'select-image' && renderSelectImageStep()}
      {step === 'confirm' && renderConfirmStep()}
      {step === 'processing' && renderProcessingStep()}
      {step === 'result' && renderResultStep()}
    </div>
  );
}

// =============================================================================
// COST BADGE
// =============================================================================

function CostBadge({ impact }: { impact: StyleData['costImpact'] }) {
  const config = {
    budget: { label: 'Budget-Friendly', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    moderate: { label: 'Moderate', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    premium: { label: 'Premium', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    luxury: { label: 'Luxury', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  };

  return (
    <span className={cn('text-xs px-2 py-1 rounded-full font-medium', config[impact].color)}>
      {config[impact].label}
    </span>
  );
}
