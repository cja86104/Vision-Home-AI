'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  Search,
  Upload,
  Camera,
  Loader2,
  ExternalLink,
  ShoppingCart,
  Star,
  Check,
  X,
  Sparkles,
  Palette,
  Box,
  DollarSign,
  ChevronRight,
  ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageUpload } from '@/components/ui/image-upload';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface MaterialMatch {
  id: string;
  name: string;
  brand: string;
  category: string;
  color: string;
  colorHex?: string;
  material: string;
  matchScore: number;
  price?: number;
  priceUnit?: string;
  imageUrl: string;
  productUrl?: string;
  supplier?: string;
  inStock?: boolean;
  specifications?: Record<string, string>;
}

interface AnalysisResult {
  detectedMaterial: string;
  detectedColor: string;
  detectedPattern?: string;
  confidence: number;
  category: string;
  matches: MaterialMatch[];
}

// =============================================================================
// MATERIAL CATEGORIES
// =============================================================================

const MATERIAL_CATEGORIES = [
  { id: 'siding', name: 'Siding', icon: Box },
  { id: 'roofing', name: 'Roofing', icon: Box },
  { id: 'stone', name: 'Stone & Brick', icon: Box },
  { id: 'flooring', name: 'Flooring', icon: Box },
  { id: 'decking', name: 'Decking', icon: Box },
  { id: 'paint', name: 'Paint', icon: Palette },
  { id: 'tile', name: 'Tile', icon: Box },
  { id: 'countertop', name: 'Countertops', icon: Box },
];

// =============================================================================
// MATERIAL MATCH COMPONENT
// =============================================================================

export function MaterialMatchAI({ className }: { className?: string }) {
  const [uploadedImage, setUploadedImage] = React.useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<AnalysisResult | null>(null);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [savedMatches, setSavedMatches] = React.useState<MaterialMatch[]>([]);

  // Analyze uploaded image
  const handleAnalyze = async () => {
    if (!uploadedImage) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/material-match/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: uploadedImage }),
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysisResult(data);
      } else {
        throw new Error('Analysis failed');
      }
    } catch (error) {
      toast.error({ title: 'Failed to analyze image' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Save match for later
  const handleSaveMatch = (match: MaterialMatch) => {
    if (savedMatches.find((m) => m.id === match.id)) {
      setSavedMatches((prev) => prev.filter((m) => m.id !== match.id));
      toast.success({ title: 'Removed from saved' });
    } else {
      setSavedMatches((prev) => [...prev, match]);
      toast.success({ title: 'Saved to your list' });
    }
  };

  // Filter matches by category
  const filteredMatches = React.useMemo(() => {
    if (!analysisResult) return [];
    if (selectedCategory === 'all') return analysisResult.matches;
    return analysisResult.matches.filter((m) => m.category === selectedCategory);
  }, [analysisResult, selectedCategory]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Material Match AI
          </CardTitle>
          <CardDescription>
            Upload a photo of any material and we'll find matching products from top suppliers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ImageUpload
            value={uploadedImage || undefined}
            onChange={(url) => setUploadedImage(url)}
            aspectRatio="video"
          />

          {uploadedImage && !analysisResult && (
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Material...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Find Matching Products
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResult && (
        <>
          {/* Detected Material Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
                  {uploadedImage && (
                    <Image
                      src={uploadedImage}
                      alt="Uploaded material"
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">Material Detected</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{analysisResult.detectedMaterial}</Badge>
                    <Badge variant="outline" className="flex items-center gap-1">
                      <div
                        className="h-3 w-3 rounded-full border"
                        style={{ backgroundColor: analysisResult.detectedColor }}
                      />
                      {analysisResult.detectedColor}
                    </Badge>
                    {analysisResult.detectedPattern && (
                      <Badge variant="outline">{analysisResult.detectedPattern}</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {Math.round(analysisResult.confidence * 100)}% confidence • 
                    {analysisResult.matches.length} matches found
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setUploadedImage(null);
                    setAnalysisResult(null);
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
            >
              All ({analysisResult.matches.length})
            </Button>
            {MATERIAL_CATEGORIES.filter((cat) =>
              analysisResult.matches.some((m) => m.category === cat.id)
            ).map((cat) => {
              const count = analysisResult.matches.filter((m) => m.category === cat.id).length;
              return (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name} ({count})
                </Button>
              );
            })}
          </div>

          {/* Matches Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMatches.map((match) => (
              <MaterialMatchCard
                key={match.id}
                match={match}
                isSaved={savedMatches.some((m) => m.id === match.id)}
                onSave={() => handleSaveMatch(match)}
              />
            ))}
          </div>
        </>
      )}

      {/* Saved Matches */}
      {savedMatches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Saved Materials ({savedMatches.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {savedMatches.map((match) => (
                <div
                  key={match.id}
                  className="relative h-16 w-16 rounded-lg overflow-hidden bg-muted shrink-0 group"
                >
                  <Image
                    src={match.imageUrl}
                    alt={match.name}
                    fill
                    className="object-cover"
                  />
                  <button
                    onClick={() => handleSaveMatch(match)}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <X className="h-5 w-5 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// =============================================================================
// MATERIAL MATCH CARD
// =============================================================================

function MaterialMatchCard({
  match,
  isSaved,
  onSave,
}: {
  match: MaterialMatch;
  isSaved: boolean;
  onSave: () => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-square bg-muted">
        <Image
          src={match.imageUrl}
          alt={match.name}
          fill
          className="object-cover"
        />
        <div className="absolute top-2 left-2">
          <Badge className="bg-black/70 text-white">
            {Math.round(match.matchScore * 100)}% match
          </Badge>
        </div>
        <button
          onClick={onSave}
          className={cn(
            'absolute top-2 right-2 h-8 w-8 rounded-full flex items-center justify-center transition-colors',
            isSaved
              ? 'bg-primary text-primary-foreground'
              : 'bg-white/90 text-muted-foreground hover:bg-white'
          )}
        >
          {isSaved ? <Check className="h-4 w-4" /> : <Star className="h-4 w-4" />}
        </button>
      </div>
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h4 className="font-medium text-sm line-clamp-1">{match.name}</h4>
            <p className="text-xs text-muted-foreground">{match.brand}</p>
          </div>
          {match.colorHex && (
            <div
              className="h-6 w-6 rounded-full border shrink-0"
              style={{ backgroundColor: match.colorHex }}
              title={match.color}
            />
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            {match.price && (
              <p className="font-semibold text-sm">
                {formatCurrency(match.price)}
                {match.priceUnit && (
                  <span className="text-xs text-muted-foreground">/{match.priceUnit}</span>
                )}
              </p>
            )}
            {match.inStock !== undefined && (
              <p className={cn(
                'text-xs',
                match.inStock ? 'text-green-600' : 'text-red-600'
              )}>
                {match.inStock ? 'In Stock' : 'Out of Stock'}
              </p>
            )}
          </div>
          {match.productUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={match.productUrl} target="_blank" rel="noopener noreferrer">
                View
                <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// MATERIAL MATCH PAGE WRAPPER
// =============================================================================

export default function MaterialMatchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Material Match</h1>
        <p className="text-muted-foreground">
          Find exact or similar materials from a photo
        </p>
      </div>
      <MaterialMatchAI />
    </div>
  );
}
