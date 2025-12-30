'use client';

import * as React from 'react';
import Image from 'next/image';
import { Upload, X, ImageIcon, AlertCircle, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface ImageUploadProps {
  value?: string;
  onChange: (url: string | null, file?: File) => void;
  onUpload?: (file: File) => Promise<{ url: string; path: string }>;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  aspectRatio?: 'square' | 'video' | 'auto';
  disabled?: boolean;
  className?: string;
}

// =============================================================================
// IMAGE UPLOAD
// =============================================================================

export function ImageUpload({
  value,
  onChange,
  onUpload,
  maxSizeMB = 10,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'],
  aspectRatio = 'video',
  disabled = false,
  className,
}: ImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(value || null);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const aspectClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    auto: 'min-h-[200px]',
  };

  // Validate file
  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return `Invalid file type. Please upload ${acceptedTypes.map((t) => t.split('/')[1].toUpperCase()).join(', ')}`;
    }
    if (file.size > maxSizeBytes) {
      return `File too large. Maximum size is ${maxSizeMB}MB`;
    }
    return null;
  };

  // Handle file selection
  const handleFile = async (file: File) => {
    setError(null);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Create preview
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);

    if (onUpload) {
      // Upload immediately
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      try {
        const result = await onUpload(file);
        clearInterval(progressInterval);
        setUploadProgress(100);
        onChange(result.url, file);

        // Clean up preview URL
        URL.revokeObjectURL(preview);
        setPreviewUrl(result.url);
      } catch (err) {
        clearInterval(progressInterval);
        setError(err instanceof Error ? err.message : 'Upload failed');
        setPreviewUrl(null);
        onChange(null);
      } finally {
        setIsUploading(false);
        setTimeout(() => setUploadProgress(0), 500);
      }
    } else {
      // Just store the file, parent will handle upload
      onChange(preview, file);
    }
  };

  // Handle drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled || isUploading) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  // Handle drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Handle click/input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      inputRef.current?.click();
    }
  };

  // Clear selection
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setError(null);
    onChange(null);
  };

  // Clean up preview URL on unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Update preview when value changes externally
  React.useEffect(() => {
    if (value && value !== previewUrl) {
      setPreviewUrl(value);
    }
  }, [value]);

  return (
    <div className={cn('relative', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled || isUploading}
      />

      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'relative rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden',
          aspectClass[aspectRatio],
          isDragging && 'border-primary bg-primary/5',
          !isDragging && !previewUrl && 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50',
          previewUrl && 'border-transparent',
          (disabled || isUploading) && 'cursor-not-allowed opacity-50',
          error && 'border-destructive'
        )}
      >
        {/* Preview */}
        {previewUrl ? (
          <>
            <Image
              src={previewUrl}
              alt="Preview"
              fill
              className="object-cover"
            />

            {/* Overlay with actions */}
            <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
              {!isUploading && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleClick}
                  >
                    Replace
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleClear}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p className="text-sm mb-2">Uploading...</p>
                <div className="w-32">
                  <Progress value={uploadProgress} className="h-1" />
                </div>
              </div>
            )}

            {/* Success indicator */}
            {uploadProgress === 100 && !isUploading && (
              <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className={cn(
              'flex h-14 w-14 items-center justify-center rounded-full mb-4 transition-colors',
              isDragging ? 'bg-primary/20' : 'bg-muted'
            )}>
              {isDragging ? (
                <Upload className="h-7 w-7 text-primary" />
              ) : (
                <ImageIcon className="h-7 w-7 text-muted-foreground" />
              )}
            </div>

            <p className="text-sm font-medium mb-1">
              {isDragging ? 'Drop your image here' : 'Drag & drop an image'}
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              {acceptedTypes.map((t) => t.split('/')[1].toUpperCase()).join(', ')} • Max {maxSizeMB}MB
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// MULTI IMAGE UPLOAD
// =============================================================================

interface MultiImageUploadProps {
  values: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
  maxSizeMB?: number;
  className?: string;
}

export function MultiImageUpload({
  values,
  onChange,
  maxImages = 10,
  maxSizeMB = 10,
  className,
}: MultiImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const canAddMore = values.length < maxImages;

  const handleFiles = (files: FileList) => {
    const newUrls: string[] = [];
    const remaining = maxImages - values.length;

    Array.from(files).slice(0, remaining).forEach((file) => {
      if (file.type.startsWith('image/') && file.size <= maxSizeMB * 1024 * 1024) {
        newUrls.push(URL.createObjectURL(file));
      }
    });

    if (newUrls.length > 0) {
      onChange([...values, ...newUrls]);
    }
  };

  const handleRemove = (index: number) => {
    const url = values[index];
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {values.map((url, index) => (
          <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
            <Image src={url} alt={`Image ${index + 1}`} fill className="object-cover" />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            className={cn(
              'aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-colors',
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/30 hover:border-primary/50'
            )}
          >
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Add</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground">
        {values.length}/{maxImages} images • Max {maxSizeMB}MB each
      </p>
    </div>
  );
}
