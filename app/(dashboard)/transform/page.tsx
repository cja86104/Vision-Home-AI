'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { 
  Upload, 
  Wand2, 
  ArrowRight, 
  ImageIcon, 
  X, 
  Loader2,
  Check,
  Download,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ImageCompareSlider } from '@/components/compare/image-compare';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';

// =============================================================================
// TRANSFORM OPTIONS
// =============================================================================

const TRANSFORM_OPTIONS = [
  { id: 'siding', label: 'Siding', icon: '🏠', description: 'Change exterior siding material' },
  { id: 'roofing', label: 'Roofing', icon: '🏗️', description: 'New roof style or material' },
  { id: 'exterior_paint', label: 'Paint', icon: '🎨', description: 'Fresh exterior paint colors' },
  { id: 'windows', label: 'Windows', icon: '🪟', description: 'Update window styles' },
  { id: 'deck', label: 'Deck', icon: '🪵', description: 'Add or update a deck' },
  { id: 'pool', label: 'Pool', icon: '🏊', description: 'Add a swimming pool' },
  { id: 'landscaping', label: 'Landscaping', icon: '🌳', description: 'Improve yard & plants' },
  { id: 'patio', label: 'Patio', icon: '🪨', description: 'Add patio or hardscape' },
] as const;

type TransformOptionId = typeof TRANSFORM_OPTIONS[number]['id'];

// =============================================================================
// COMPONENT
// =============================================================================

export default function TransformPage() {
  const router = useRouter();
  
  // Image state
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  // Transform option state
  const [selectedOption, setSelectedOption] = React.useState<TransformOptionId | null>(null);
  
  // Processing state
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState('');
  
  // Result state
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [projectId, setProjectId] = React.useState<string | null>(null);

  // =============================================================================
  // FILE HANDLERS
  // =============================================================================

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error({
        title: 'Invalid file type',
        description: 'Please upload an image file (JPG, PNG, WebP)',
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error({
        title: 'File too large',
        description: 'Please upload an image smaller than 10MB',
      });
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setResultUrl(null);
    setProjectId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // =============================================================================
  // TRANSFORM HANDLER
  // =============================================================================

  const handleStartTransform = async () => {
    if (!selectedFile) {
      toast.error({
        title: 'No image selected',
        description: 'Please upload an image first',
      });
      return;
    }

    if (!selectedOption) {
      toast.error({
        title: 'No option selected',
        description: 'Please select what you want to transform',
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Uploading image...');

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 2, 90));
    }, 500);

    try {
      // Step 1: Upload image and create project
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('name', `Quick ${TRANSFORM_OPTIONS.find(o => o.id === selectedOption)?.label} Transform`);

      const uploadRes = await fetch('/api/projects/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || 'Failed to upload image');
      }

      const uploadData = await uploadRes.json();
      const newProjectId = uploadData.projectId;
      const imageUrl = uploadData.imageUrl;
      setProjectId(newProjectId);

      // Step 2: Run transformation
      setStatusMessage('AI is transforming your home...');

      const option = TRANSFORM_OPTIONS.find(o => o.id === selectedOption);
      const customPrompt = `Transform this home: ${option?.description}. Make it look professional and realistic.`;

      const transformRes = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: newProjectId,
          transformationType: selectedOption,
          inputImageUrl: imageUrl,
          strength: 0.55,
          customPrompt,
          // Add timestamp to bust cache for quick transforms
          metadata: {
            source: 'quick-transform',
            timestamp: Date.now(),
          },
        }),
      });

      if (!transformRes.ok) {
        const err = await transformRes.json();
        throw new Error(err.error || 'Transformation failed');
      }

      const transformData = await transformRes.json();

      // Check for immediate result
      if (transformData.outputUrl) {
        clearInterval(progressInterval);
        setProgress(100);
        setResultUrl(transformData.outputUrl);
        setIsProcessing(false);
        toast.success({ title: 'Transformation complete!' });
        return;
      }

      // Poll for result
      const transformId = transformData.transformationId;
      let attempts = 0;
      const maxAttempts = 60;

      const poll = async () => {
        attempts++;
        try {
          const statusRes = await fetch(`/api/transformations/${transformId}/status`);
          const statusData = await statusRes.json();

          if (statusData.status === 'completed' && statusData.outputUrl) {
            clearInterval(progressInterval);
            setProgress(100);
            setResultUrl(statusData.outputUrl);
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
          toast.error({ 
            title: 'Transformation failed', 
            description: err instanceof Error ? err.message : 'Unknown error' 
          });
        }
      };

      poll();

    } catch (err) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      toast.error({ 
        title: 'Error', 
        description: err instanceof Error ? err.message : 'Something went wrong' 
      });
    }
  };

  // =============================================================================
  // DOWNLOAD HANDLER
  // =============================================================================

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transform-${selectedOption}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      toast.error({ title: 'Download failed' });
    }
  };

  const handleStartOver = () => {
    clearImage();
    setSelectedOption(null);
    setResultUrl(null);
    setIsProcessing(false);
  };

  // =============================================================================
  // RENDER: PROCESSING STATE
  // =============================================================================

  if (isProcessing) {
    return (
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
  }

  // =============================================================================
  // RENDER: RESULT STATE
  // =============================================================================

  if (resultUrl && selectedImage) {
    const optionLabel = TRANSFORM_OPTIONS.find(o => o.id === selectedOption)?.label;
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-green-600 mb-2">
            <Check className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Transformation Complete!</h2>
          </div>
          <p className="text-muted-foreground">
            Your home has been transformed with {optionLabel}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <ImageCompareSlider
              beforeSrc={selectedImage}
              afterSrc={resultUrl}
              beforeLabel="Original"
              afterLabel={optionLabel || 'Transformed'}
            />
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3 justify-center">
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download Result
          </Button>
          {projectId && (
            <Button variant="outline" onClick={() => router.push(`/projects/${projectId}/transform`)}>
              <Wand2 className="mr-2 h-4 w-4" />
              Add More Changes
            </Button>
          )}
          <Button variant="outline" onClick={handleStartOver}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Start Over
          </Button>
        </div>
      </div>
    );
  }

  // =============================================================================
  // RENDER: MAIN FORM
  // =============================================================================

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Quick Transform</h2>
        <p className="text-muted-foreground">
          Upload a photo of your home and transform it with AI
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>
              Upload a clear, front-facing photo of your home exterior
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedImage ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 cursor-pointer transition-colors',
                  isDragging 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <div className="mb-4 rounded-full bg-muted p-4">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="mb-2 font-medium">Drop your image here</p>
                <p className="text-sm text-muted-foreground">
                  or click to browse
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  JPG, PNG, or WebP up to 10MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="relative">
                <img
                  src={selectedImage}
                  alt="Selected home"
                  className="w-full rounded-lg object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2"
                  onClick={clearImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transform Options */}
        <Card>
          <CardHeader>
            <CardTitle>Transform Options</CardTitle>
            <CardDescription>
              Choose what you want to visualize
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              {TRANSFORM_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedOption(option.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all',
                    selectedOption === option.id
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <span className="text-2xl">{option.icon}</span>
                  <div>
                    <span className="font-medium block">{option.label}</span>
                    {selectedOption === option.id && (
                      <span className="text-xs text-muted-foreground">{option.description}</span>
                    )}
                  </div>
                  {selectedOption === option.id && (
                    <Check className="h-5 w-5 text-primary ml-auto" />
                  )}
                </button>
              ))}
            </div>

            <div className="pt-4">
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleStartTransform}
                disabled={!selectedImage || !selectedOption}
              >
                <Wand2 className="mr-2 h-5 w-5" />
                Start Transformation
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {!selectedImage && (
              <p className="text-center text-sm text-muted-foreground">
                Upload an image to get started
              </p>
            )}
            {selectedImage && !selectedOption && (
              <p className="text-center text-sm text-muted-foreground">
                Select a transform option above
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Tips for Best Results</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
            <li className="flex items-start gap-2">
              <ImageIcon className="mt-0.5 h-4 w-4 text-primary" />
              Use a clear, well-lit photo taken during the day
            </li>
            <li className="flex items-start gap-2">
              <ImageIcon className="mt-0.5 h-4 w-4 text-primary" />
              Front-facing shots work best
            </li>
            <li className="flex items-start gap-2">
              <ImageIcon className="mt-0.5 h-4 w-4 text-primary" />
              Avoid photos with cars or people in the way
            </li>
            <li className="flex items-start gap-2">
              <ImageIcon className="mt-0.5 h-4 w-4 text-primary" />
              Higher resolution images produce better results
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
