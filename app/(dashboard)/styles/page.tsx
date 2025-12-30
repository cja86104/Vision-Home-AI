'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  Wand2,
  ArrowRight,
  Sparkles,
  Lock,
  Filter,
  Grid3X3,
  LayoutList,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface StylePreset {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  transformation_type?: string;
  preview_image_url?: string;
  applicable_types?: string[];
  isLocked?: boolean;
  required_tier?: string;
}

type ViewMode = 'grid' | 'list';

// =============================================================================
// STYLES PAGE
// =============================================================================

export default function StylesPage() {
  const [presets, setPresets] = React.useState<StylePreset[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<ViewMode>('grid');
  const [error, setError] = React.useState<string | null>(null);

  // =============================================================================
  // FETCH PRESETS
  // =============================================================================

  React.useEffect(() => {
    async function fetchPresets() {
      setIsLoading(true);
      setError(null);

      try {
        const url = new URL('/api/presets', window.location.origin);
        if (selectedCategory) {
          url.searchParams.set('category', selectedCategory);
        }

        const res = await fetch(url.toString());

        if (!res.ok) {
          throw new Error('Failed to fetch styles');
        }

        const data = await res.json();
        setPresets(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load styles');
      } finally {
        setIsLoading(false);
      }
    }

    fetchPresets();
  }, [selectedCategory]);

  // =============================================================================
  // FILTER & GROUP
  // =============================================================================

  const filteredPresets = React.useMemo(() => {
    if (!searchQuery) return presets;

    const query = searchQuery.toLowerCase();
    return presets.filter(
      (preset) =>
        preset.name.toLowerCase().includes(query) ||
        preset.description?.toLowerCase().includes(query) ||
        preset.category?.toLowerCase().includes(query)
    );
  }, [presets, searchQuery]);

  const groupedPresets = React.useMemo(() => {
    return filteredPresets.reduce((acc, preset) => {
      const category = preset.category || 'Other';
      if (!acc[category]) acc[category] = [];
      acc[category].push(preset);
      return acc;
    }, {} as Record<string, StylePreset[]>);
  }, [filteredPresets]);

  const categories = React.useMemo(() => {
    const cats = new Set(presets.map((p) => p.category || 'Other'));
    return Array.from(cats).sort();
  }, [presets]);

  // =============================================================================
  // RENDER
  // =============================================================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Style Library</h1>
          <p className="text-muted-foreground">
            Browse design presets and start transforming your home
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <Wand2 className="mr-2 h-4 w-4" />
            Quick Transform
          </Link>
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search styles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>

          {/* View Toggle */}
          <div className="flex items-center rounded-lg border p-1 ml-2">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <LayoutList className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Ready to transform your home?</h3>
              <p className="text-sm text-muted-foreground">
                Select a style below or upload your own photo to get started
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/projects/new">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div
          className={cn(
            'gap-4',
            viewMode === 'grid'
              ? 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'space-y-2'
          )}
        >
          {[...Array(8)].map((_, i) =>
            viewMode === 'grid' ? (
              <Card key={i} className="overflow-hidden">
                <div className="aspect-video bg-muted animate-pulse" />
                <CardContent className="p-4 space-y-2">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                  <div className="h-5 w-32 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-full bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ) : (
              <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
            )
          )}
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-destructive font-medium mb-2">Failed to load styles</p>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredPresets.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Filter className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No styles found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'No styles available in this category'}
            </p>
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Styles Grid/List */}
      {!isLoading && !error && filteredPresets.length > 0 && (
        <div className="space-y-10">
          {Object.entries(groupedPresets).map(([category, categoryPresets]) => {
            if (!categoryPresets || categoryPresets.length === 0) return null;

            return (
              <section key={category}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">{category}</h2>
                    <p className="text-sm text-muted-foreground">
                      {categoryPresets.length} style{categoryPresets.length !== 1 ? 's' : ''} available
                    </p>
                  </div>
                </div>

                {viewMode === 'grid' ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {categoryPresets.map((preset) => (
                      <StyleCard key={preset.id} preset={preset} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {categoryPresets.map((preset) => (
                      <StyleCardList key={preset.id} preset={preset} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// STYLE CARD (Grid)
// =============================================================================

function StyleCard({ preset }: { preset: StylePreset }) {
  const href = preset.isLocked
    ? '/settings/billing'
    : `/projects/new?style=${preset.slug}`;

  return (
    <Link href={href}>
      <Card
        className={cn(
          'overflow-hidden cursor-pointer transition-all hover:shadow-lg group',
          preset.isLocked
            ? 'opacity-75 hover:opacity-100'
            : 'hover:border-primary/50'
        )}
      >
        {/* Preview Image */}
        <div className="aspect-video bg-gradient-to-br from-primary/10 to-muted relative overflow-hidden">
          {preset.preview_image_url ? (
            <Image
              src={preset.preview_image_url}
              alt={preset.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary/40" />
            </div>
          )}

          {/* Locked Overlay */}
          {preset.isLocked && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="bg-white/90 rounded-full p-2">
                <Lock className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          )}

          {/* Hover Overlay */}
          {!preset.isLocked && (
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
              <Button size="sm" variant="secondary">
                Use This Style
              </Button>
            </div>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-4">
          <div className="mb-1 text-xs font-medium text-primary capitalize">
            {preset.category?.replace('_', ' ')}
          </div>
          <h3 className="font-semibold truncate">{preset.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
            {preset.description}
          </p>

          {/* Applicable Types */}
          {preset.applicable_types && preset.applicable_types.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {preset.applicable_types.slice(0, 3).map((type) => (
                <span
                  key={type}
                  className="inline-block px-2 py-0.5 text-xs bg-muted rounded-full"
                >
                  {type.replace('exterior_', '').replace('outdoor_', '').replace('_', ' ')}
                </span>
              ))}
              {preset.applicable_types.length > 3 && (
                <span className="inline-block px-2 py-0.5 text-xs bg-muted rounded-full">
                  +{preset.applicable_types.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Locked Badge */}
          {preset.isLocked && (
            <div className="mt-3 flex items-center gap-1 text-xs text-amber-600">
              <Lock className="h-3 w-3" />
              Upgrade to {preset.required_tier || 'Pro'} to unlock
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

// =============================================================================
// STYLE CARD (List)
// =============================================================================

function StyleCardList({ preset }: { preset: StylePreset }) {
  const href = preset.isLocked
    ? '/settings/billing'
    : `/projects/new?style=${preset.slug}`;

  return (
    <Link href={href}>
      <div
        className={cn(
          'flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50',
          preset.isLocked && 'opacity-75'
        )}
      >
        <div className="h-16 w-24 shrink-0 rounded-lg bg-muted overflow-hidden relative">
          {preset.preview_image_url ? (
            <Image
              src={preset.preview_image_url}
              alt={preset.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-muted-foreground/50" />
            </div>
          )}
          {preset.isLocked && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Lock className="h-4 w-4 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium truncate">{preset.name}</h3>
            <span className="text-xs text-primary capitalize shrink-0">
              {preset.category?.replace('_', ' ')}
            </span>
          </div>
          <p className="text-sm text-muted-foreground truncate">{preset.description}</p>
        </div>

        {!preset.isLocked && (
          <Button variant="ghost" size="sm" className="shrink-0">
            Use
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </Link>
  );
}
