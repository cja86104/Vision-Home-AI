'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  Wand2,
  ArrowRight,
  Sparkles,
  Heart,
  X,
  Filter,
  Grid3X3,
  LayoutList,
  ChevronRight,
  Check,
  Clock,
  DollarSign,
  Palette,
  Star,
  TrendingUp,
  Zap,
  HelpCircle,
  ExternalLink,
  Share2,
  Bookmark,
  ChevronLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  ALL_STYLES,
  STYLE_COLLECTIONS,
  STYLE_QUIZ,
  getFeaturedStyles,
  getNewStyles,
  getStyleById,
  getCollectionStyles,
  calculateQuizResults,
  type StyleData,
  type StyleCollection,
  type QuizQuestion,
} from '@/lib/data/styles';

// =============================================================================
// TYPES
// =============================================================================

type ViewMode = 'grid' | 'list';
type CategoryFilter = 'all' | 'exterior' | 'interior' | 'outdoor' | 'landscaping';
type CostFilter = 'all' | 'budget' | 'moderate' | 'premium' | 'luxury';

// =============================================================================
// STYLES PAGE
// =============================================================================

export default function StylesPage() {
  // State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<CategoryFilter>('all');
  const [costFilter, setCostFilter] = React.useState<CostFilter>('all');
  const [viewMode, setViewMode] = React.useState<ViewMode>('grid');
  const [selectedStyle, setSelectedStyle] = React.useState<StyleData | null>(null);
  const [savedStyles, setSavedStyles] = React.useState<string[]>([]);
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [quizStep, setQuizStep] = React.useState(0);
  const [quizAnswers, setQuizAnswers] = React.useState<Record<string, string>>({});
  const [quizResults, setQuizResults] = React.useState<StyleData[] | null>(null);

  // Derived data
  const featuredStyles = getFeaturedStyles();
  const newStyles = getNewStyles();

  const filteredStyles = React.useMemo(() => {
    let styles = ALL_STYLES;

    // Category filter
    if (categoryFilter !== 'all') {
      styles = styles.filter(s => s.category === categoryFilter);
    }

    // Cost filter
    if (costFilter !== 'all') {
      styles = styles.filter(s => s.costImpact === costFilter);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      styles = styles.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.tags.some(t => t.toLowerCase().includes(query)) ||
        s.aesthetic.toLowerCase().includes(query)
      );
    }

    return styles;
  }, [categoryFilter, costFilter, searchQuery]);

  // Group by category
  const stylesByCategory = React.useMemo(() => {
    const grouped: Record<string, StyleData[]> = {};
    filteredStyles.forEach(style => {
      const cat = style.category;
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(style);
    });
    return grouped;
  }, [filteredStyles]);

  // Handlers
  const handleSaveStyle = (styleId: string) => {
    setSavedStyles(prev =>
      prev.includes(styleId)
        ? prev.filter(id => id !== styleId)
        : [...prev, styleId]
    );
  };

  const handleQuizAnswer = (answerId: string) => {
    const currentQuestion = STYLE_QUIZ[quizStep];
    setQuizAnswers(prev => ({ ...prev, [currentQuestion.id]: answerId }));

    if (quizStep < STYLE_QUIZ.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      // Calculate results
      const results = calculateQuizResults({ ...quizAnswers, [currentQuestion.id]: answerId });
      setQuizResults(results);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setQuizAnswers({});
    setQuizResults(null);
  };

  // =============================================================================
  // RENDER: HERO SECTION
  // =============================================================================

  const renderHero = () => (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border">
      <div className="grid lg:grid-cols-2 gap-6 p-8">
        <div className="space-y-4">
          <Badge variant="secondary" className="mb-2">
            <Sparkles className="h-3 w-3 mr-1" />
            {ALL_STYLES.length} Curated Styles
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Find Your Perfect Style
          </h1>
          <p className="text-lg text-muted-foreground">
            Browse our curated collection of design styles for exterior, interior, 
            outdoor living, and landscaping transformations.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => setShowQuiz(true)}>
              <HelpCircle className="mr-2 h-4 w-4" />
              Take the Style Quiz
            </Button>
            <Button variant="outline" asChild>
              <Link href="/projects/new">
                <Wand2 className="mr-2 h-4 w-4" />
                Quick Transform
              </Link>
            </Button>
          </div>
        </div>

        {/* Featured style preview */}
        <div className="relative hidden lg:block">
          <div className="grid grid-cols-2 gap-3">
            {featuredStyles.slice(0, 4).map((style, i) => (
              <div
                key={style.id}
                className={cn(
                  'relative aspect-video rounded-lg overflow-hidden cursor-pointer transition-transform hover:scale-105',
                  i === 0 && 'col-span-2'
                )}
                onClick={() => setSelectedStyle(style)}
              >
                <Image
                  src={style.imageUrl}
                  alt={style.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-2">
                  <p className="text-white text-sm font-medium">{style.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // =============================================================================
  // RENDER: COLLECTIONS
  // =============================================================================

  const renderCollections = () => (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Curated Collections</h2>
          <p className="text-sm text-muted-foreground">Complete style packages for your whole home</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STYLE_COLLECTIONS.map(collection => (
          <CollectionCard
            key={collection.id}
            collection={collection}
            onStyleClick={setSelectedStyle}
          />
        ))}
      </div>
    </section>
  );

  // =============================================================================
  // RENDER: FILTERS
  // =============================================================================

  const renderFilters = () => (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search styles, tags, aesthetics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Category filter */}
        <div className="flex gap-1 p-1 rounded-lg border bg-muted/30">
          {(['all', 'exterior', 'interior', 'outdoor', 'landscaping'] as CategoryFilter[]).map(cat => (
            <Button
              key={cat}
              variant={categoryFilter === cat ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setCategoryFilter(cat)}
              className="capitalize"
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Cost filter */}
        <select
          value={costFilter}
          onChange={(e) => setCostFilter(e.target.value as CostFilter)}
          className="h-9 px-3 rounded-md border bg-background text-sm"
        >
          <option value="all">All Budgets</option>
          <option value="budget">Budget-Friendly</option>
          <option value="moderate">Moderate</option>
          <option value="premium">Premium</option>
          <option value="luxury">Luxury</option>
        </select>

        {/* View toggle */}
        <div className="flex items-center rounded-lg border p-1">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode('list')}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  // =============================================================================
  // RENDER: NEW STYLES
  // =============================================================================

  const renderNewStyles = () => {
    if (newStyles.length === 0) return null;

    return (
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-amber-500" />
          <h2 className="text-xl font-semibold">New Arrivals</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {newStyles.map(style => (
            <StyleCard
              key={style.id}
              style={style}
              isSaved={savedStyles.includes(style.id)}
              onSave={() => handleSaveStyle(style.id)}
              onClick={() => setSelectedStyle(style)}
              viewMode="grid"
            />
          ))}
        </div>
      </section>
    );
  };

  // =============================================================================
  // RENDER: MAIN STYLES GRID
  // =============================================================================

  const renderStylesGrid = () => {
    if (filteredStyles.length === 0) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Filter className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No styles found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your filters or search query
            </p>
            <Button variant="outline" onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setCostFilter('all');
            }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      );
    }

    // Group view
    if (categoryFilter === 'all' && !searchQuery) {
      return (
        <div className="space-y-10">
          {Object.entries(stylesByCategory).map(([category, styles]) => (
            <section key={category} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold capitalize">{category} Styles</h2>
                  <p className="text-sm text-muted-foreground">
                    {styles.length} style{styles.length !== 1 ? 's' : ''} available
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCategoryFilter(category as CategoryFilter)}
                >
                  View All
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>

              <div className={cn(
                viewMode === 'grid'
                  ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'space-y-2'
              )}>
                {styles.slice(0, viewMode === 'grid' ? 4 : 3).map(style => (
                  <StyleCard
                    key={style.id}
                    style={style}
                    isSaved={savedStyles.includes(style.id)}
                    onSave={() => handleSaveStyle(style.id)}
                    onClick={() => setSelectedStyle(style)}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      );
    }

    // Flat view
    return (
      <div className={cn(
        viewMode === 'grid'
          ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          : 'space-y-2'
      )}>
        {filteredStyles.map(style => (
          <StyleCard
            key={style.id}
            style={style}
            isSaved={savedStyles.includes(style.id)}
            onSave={() => handleSaveStyle(style.id)}
            onClick={() => setSelectedStyle(style)}
            viewMode={viewMode}
          />
        ))}
      </div>
    );
  };

  // =============================================================================
  // RENDER: QUIZ MODAL
  // =============================================================================

  const renderQuizModal = () => {
    if (!showQuiz) return null;

    const currentQuestion = STYLE_QUIZ[quizStep];
    const progress = ((quizStep + 1) / STYLE_QUIZ.length) * 100;

    return (
      <Dialog open={showQuiz} onOpenChange={setShowQuiz}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" />
              Find Your Style
            </DialogTitle>
          </DialogHeader>

          {!quizResults ? (
            <div className="space-y-6">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Question {quizStep + 1} of {STYLE_QUIZ.length}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>

              {/* Question */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">{currentQuestion.question}</h3>
                <div className="grid gap-3">
                  {currentQuestion.options.map(option => (
                    <button
                      key={option.id}
                      onClick={() => handleQuizAnswer(option.id)}
                      className={cn(
                        'p-4 text-left rounded-lg border-2 transition-all hover:border-primary hover:bg-primary/5',
                        quizAnswers[currentQuestion.id] === option.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border'
                      )}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation */}
              {quizStep > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setQuizStep(quizStep - 1)}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Your Style Matches</h3>
                <p className="text-muted-foreground">
                  Based on your answers, here are your top style recommendations
                </p>
              </div>

              <div className="grid gap-3">
                {quizResults.slice(0, 4).map(style => (
                  <button
                    key={style.id}
                    onClick={() => {
                      setSelectedStyle(style);
                      setShowQuiz(false);
                    }}
                    className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 text-left"
                  >
                    <div className="relative h-16 w-24 rounded-lg overflow-hidden shrink-0">
                      <Image
                        src={style.imageUrl}
                        alt={style.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{style.name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {style.description}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={resetQuiz} className="flex-1">
                  Retake Quiz
                </Button>
                <Button onClick={() => setShowQuiz(false)} className="flex-1">
                  Browse All Styles
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  };

  // =============================================================================
  // MAIN RENDER
  // =============================================================================

  return (
    <div className="space-y-8">
      {renderHero()}
      {renderCollections()}
      
      <Separator />
      
      {renderFilters()}
      {categoryFilter === 'all' && !searchQuery && renderNewStyles()}
      {renderStylesGrid()}
      
      {/* Style Detail Modal */}
      {selectedStyle && (
        <StyleDetailModal
          style={selectedStyle}
          isSaved={savedStyles.includes(selectedStyle.id)}
          onSave={() => handleSaveStyle(selectedStyle.id)}
          onClose={() => setSelectedStyle(null)}
        />
      )}

      {/* Quiz Modal */}
      {renderQuizModal()}
    </div>
  );
}

// =============================================================================
// COLLECTION CARD
// =============================================================================

function CollectionCard({
  collection,
  onStyleClick,
}: {
  collection: StyleCollection;
  onStyleClick: (style: StyleData) => void;
}) {
  const styles = getCollectionStyles(collection.id);

  return (
    <Card className="overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow">
      <div className="relative aspect-video">
        <Image
          src={collection.imageUrl}
          alt={collection.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        {collection.badge && (
          <Badge className="absolute top-3 left-3">{collection.badge}</Badge>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-semibold">{collection.name}</h3>
          <p className="text-white/80 text-sm truncate">{collection.description}</p>
        </div>
      </div>
      <CardContent className="p-3">
        <div className="flex gap-1">
          {styles.slice(0, 4).map(style => (
            <button
              key={style.id}
              onClick={(e) => {
                e.stopPropagation();
                onStyleClick(style);
              }}
              className="relative w-10 h-10 rounded overflow-hidden hover:ring-2 ring-primary"
            >
              <Image
                src={style.imageUrl}
                alt={style.name}
                fill
                className="object-cover"
              />
            </button>
          ))}
          {styles.length > 4 && (
            <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs font-medium">
              +{styles.length - 4}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// STYLE CARD
// =============================================================================

function StyleCard({
  style,
  isSaved,
  onSave,
  onClick,
  viewMode,
}: {
  style: StyleData;
  isSaved: boolean;
  onSave: () => void;
  onClick: () => void;
  viewMode: ViewMode;
}) {
  if (viewMode === 'list') {
    return (
      <div
        onClick={onClick}
        className="flex items-center gap-4 rounded-lg border p-3 cursor-pointer transition-colors hover:bg-muted/50"
      >
        <div className="relative h-16 w-24 rounded-lg overflow-hidden shrink-0">
          <Image
            src={style.imageUrl}
            alt={style.name}
            fill
            className="object-cover"
          />
          {style.new && (
            <Badge className="absolute top-1 left-1 text-[10px] px-1 py-0">New</Badge>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium truncate">{style.name}</h3>
            <span className="text-xs text-primary capitalize shrink-0">{style.category}</span>
          </div>
          <p className="text-sm text-muted-foreground truncate">{style.description}</p>
          <div className="flex items-center gap-2 mt-1">
            <CostBadge impact={style.costImpact} />
            <span className="text-xs text-muted-foreground capitalize">{style.aesthetic}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onSave();
            }}
          >
            <Heart className={cn('h-4 w-4', isSaved && 'fill-red-500 text-red-500')} />
          </Button>
          <Button variant="ghost" size="sm">
            Use
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card
      className="overflow-hidden cursor-pointer transition-all hover:shadow-lg group"
      onClick={onClick}
    >
      <div className="relative aspect-video">
        <Image
          src={style.imageUrl}
          alt={style.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {style.featured && (
            <Badge className="bg-amber-500">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          )}
          {style.new && <Badge variant="secondary">New</Badge>}
        </div>

        {/* Save button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onSave();
          }}
        >
          <Heart className={cn('h-4 w-4', isSaved && 'fill-red-500 text-red-500')} />
        </Button>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button size="sm">View Details</Button>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <span className="text-xs font-medium text-primary capitalize">{style.category}</span>
            <h3 className="font-semibold">{style.name}</h3>
          </div>
          <CostBadge impact={style.costImpact} />
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {style.description}
        </p>

        {/* Color palette preview */}
        <div className="flex gap-1">
          {style.colorPalette.slice(0, 5).map(color => (
            <div
              key={color.hex}
              className="h-4 w-4 rounded-full border border-border"
              style={{ backgroundColor: color.hex }}
              title={color.name}
            />
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-3">
          {style.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-muted rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// COST BADGE
// =============================================================================

function CostBadge({ impact }: { impact: StyleData['costImpact'] }) {
  const config = {
    budget: { label: '$', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    moderate: { label: '$$', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    premium: { label: '$$$', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    luxury: { label: '$$$$', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  };

  return (
    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', config[impact].color)}>
      {config[impact].label}
    </span>
  );
}

// =============================================================================
// STYLE DETAIL MODAL
// =============================================================================

function StyleDetailModal({
  style,
  isSaved,
  onSave,
  onClose,
}: {
  style: StyleData;
  isSaved: boolean;
  onSave: () => void;
  onClose: () => void;
}) {
  const [activeImage, setActiveImage] = React.useState(0);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="sr-only">
          <DialogTitle>{style.name}</DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-video rounded-lg overflow-hidden">
              <Image
                src={style.galleryUrls[activeImage] || style.imageUrl}
                alt={style.name}
                fill
                className="object-cover"
              />
            </div>
            {style.galleryUrls.length > 1 && (
              <div className="flex gap-2">
                {style.galleryUrls.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      'relative w-16 h-12 rounded overflow-hidden border-2',
                      activeImage === i ? 'border-primary' : 'border-transparent'
                    )}
                  >
                    <Image src={url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm text-primary capitalize">{style.category}</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground capitalize">{style.aesthetic}</span>
              </div>
              <h2 className="text-2xl font-bold">{style.name}</h2>
            </div>

            <p className="text-muted-foreground">{style.longDescription}</p>

            {/* Color Palette */}
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Color Palette
              </h4>
              <div className="flex flex-wrap gap-2">
                {style.colorPalette.map(color => (
                  <div key={color.hex} className="flex items-center gap-2">
                    <div
                      className="h-6 w-6 rounded-full border border-border"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="text-sm">{color.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost & Popularity */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <DollarSign className="h-4 w-4" />
                  Cost Impact
                </div>
                <div className="flex items-center gap-2">
                  <CostBadge impact={style.costImpact} />
                  <span className="text-sm">
                    {style.costMultiplier > 1 
                      ? `+${Math.round((style.costMultiplier - 1) * 100)}%` 
                      : style.costMultiplier < 1 
                      ? `-${Math.round((1 - style.costMultiplier) * 100)}%`
                      : 'Base price'}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <TrendingUp className="h-4 w-4" />
                  Popularity
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={style.popularityScore} className="h-2 flex-1" />
                  <span className="text-sm font-medium">{style.popularityScore}%</span>
                </div>
              </div>
            </div>

            {/* Compatible Types */}
            <div>
              <h4 className="text-sm font-medium mb-2">Works With</h4>
              <div className="flex flex-wrap gap-1">
                {style.compatibleTypes.map(type => (
                  <Badge key={type} variant="outline" className="capitalize">
                    {type.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div>
              <h4 className="text-sm font-medium mb-2">Design Tips</h4>
              <ul className="space-y-1">
                {style.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button asChild className="flex-1">
                <Link href={`/quick-transform?style=${style.slug}`}>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Use This Style
                </Link>
              </Button>
              <Button variant="outline" onClick={onSave}>
                <Heart className={cn('mr-2 h-4 w-4', isSaved && 'fill-red-500 text-red-500')} />
                {isSaved ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" size="icon">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
