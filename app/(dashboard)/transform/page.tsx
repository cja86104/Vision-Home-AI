'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Wand2, ArrowRight, ImageIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from '@/lib/hooks/use-toast';

export default function TransformPage() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartTransform = () => {
    if (!selectedFile) {
      toast.error({
        title: 'No image selected',
        description: 'Please upload an image first',
      });
      return;
    }

    // For now, redirect to create a new project with this image
    toast.info({
      title: 'Creating project...',
      description: 'Redirecting to project creation',
    });
    router.push('/projects/new');
  };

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
                className={`
                  flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 
                  cursor-pointer transition-colors
                  ${isDragging 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                  }
                `}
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
              {[
                { id: 'siding', label: 'Siding', icon: '🏠' },
                { id: 'roofing', label: 'Roofing', icon: '🏗️' },
                { id: 'paint', label: 'Paint', icon: '🎨' },
                { id: 'windows', label: 'Windows', icon: '🪟' },
                { id: 'deck', label: 'Deck', icon: '🪵' },
                { id: 'landscaping', label: 'Landscaping', icon: '🌳' },
              ].map((option) => (
                <button
                  key={option.id}
                  className="flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted"
                >
                  <span className="text-2xl">{option.icon}</span>
                  <span className="font-medium">{option.label}</span>
                </button>
              ))}
            </div>

            <div className="pt-4">
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleStartTransform}
                disabled={!selectedImage}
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
