'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Wand2,
  Settings,
  Download,
  Share2,
  Trash2,
  MoreHorizontal,
  Calendar,
  DollarSign,
  Clock,
  MapPin,
  Plus,
  Eye,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader, SectionHeader, EmptyState } from '@/components/ui/section-header';
import { StatCard } from '@/components/ui/stat-card';
import { CostRangeDisplay, CostDisclaimer } from '@/components/ui/cost-display';
import { ImageCompareSlider, TransformationGallery } from '@/components/compare/image-compare';
import { ProjectTimeline, ProjectStackTimeline } from '@/components/timeline/project-timeline';
import { toast } from '@/lib/hooks/use-toast';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils/format';
import { TRANSFORMATION_TYPES } from '@/lib/constants';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface Transformation {
  id: string;
  transformation_type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  input_image_url: string;
  output_image_url?: string;
  estimated_cost?: number;
  style_preset?: {
    name: string;
    slug: string;
  };
  created_at: string;
}

interface Project {
  id: string;
  name: string;
  status: 'active' | 'archived' | 'completed';
  original_image_url: string;
  property_address?: string;
  property_city?: string;
  property_state?: string;
  property_zip?: string;
  created_at: string;
  updated_at: string;
  transformations: Transformation[];
  total_estimated_cost?: number;
}

// =============================================================================
// PROJECT DETAIL PAGE
// =============================================================================

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = React.useState<Project | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedTransformation, setSelectedTransformation] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState('transformations');

  // Fetch project data
  React.useEffect(() => {
    async function fetchProject() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        if (res.ok) {
          const data = await res.json();
          setProject(data);
          // Select first completed transformation
          const firstCompleted = data.transformations?.find(
            (t: Transformation) => t.status === 'completed' && t.output_image_url
          );
          if (firstCompleted) {
            setSelectedTransformation(firstCompleted.id);
          }
        } else if (res.status === 404) {
          router.push('/projects');
        }
      } catch (error) {
        console.error('Failed to fetch project:', error);
      } finally {
        setIsLoading(false);
      }
    }

    if (projectId) {
      fetchProject();
    }
  }, [projectId, router]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this project? This cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success({ title: 'Project deleted' });
        router.push('/projects');
      }
    } catch (error) {
      toast.error({ title: 'Failed to delete project' });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded-xl animate-pulse" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <Card>
        <EmptyState
          title="Project not found"
          description="This project may have been deleted or you don't have access to it."
          action={{ label: 'Back to Projects', href: '/projects' }}
        />
      </Card>
    );
  }

  const completedTransformations = project.transformations.filter(
    (t) => t.status === 'completed' && t.output_image_url
  );
  const selectedTransform = completedTransformations.find((t) => t.id === selectedTransformation);

  const address = [project.property_address, project.property_city, project.property_state]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={project.name}
        description={address || undefined}
        breadcrumbs={[
          { label: 'Projects', href: '/projects' },
          { label: project.name },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button asChild>
              <Link href={`/projects/${projectId}/transform`}>
                <Wand2 className="mr-2 h-4 w-4" />
                New Transform
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/projects/${projectId}/settings`}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      {/* Main Comparison View */}
      <Card>
        <CardContent className="pt-6">
          {selectedTransform && selectedTransform.output_image_url ? (
            <ImageCompareSlider
              beforeSrc={project.original_image_url}
              afterSrc={selectedTransform.output_image_url}
              beforeLabel="Original"
              afterLabel={TRANSFORMATION_TYPES[selectedTransform.transformation_type as keyof typeof TRANSFORMATION_TYPES]?.name || 'Transformed'}
            />
          ) : (
            <div className="aspect-video relative rounded-xl overflow-hidden">
              <Image
                src={project.original_image_url}
                alt={project.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">
                <Wand2 className="h-12 w-12 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No transformations yet</h3>
                <p className="text-sm text-white/80 mb-4">Create your first transformation</p>
                <Button asChild>
                  <Link href={`/projects/${projectId}/transform`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Start Transform
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transformation Thumbnails */}
      {completedTransformations.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {completedTransformations.map((transform) => {
            const typeConfig = TRANSFORMATION_TYPES[transform.transformation_type as keyof typeof TRANSFORMATION_TYPES];
            return (
              <button
                key={transform.id}
                onClick={() => setSelectedTransformation(transform.id)}
                className={cn(
                  'relative shrink-0 w-28 aspect-video rounded-lg overflow-hidden transition-all',
                  selectedTransformation === transform.id
                    ? 'ring-2 ring-primary ring-offset-2'
                    : 'opacity-70 hover:opacity-100'
                )}
              >
                <Image
                  src={transform.output_image_url!}
                  alt={typeConfig?.name || transform.transformation_type}
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-black/60 px-2 py-1">
                  <p className="text-xs text-white truncate">
                    {typeConfig?.icon} {typeConfig?.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard
          title="Transformations"
          value={project.transformations.length}
          icon={<Wand2 className="h-5 w-5 text-muted-foreground" />}
        />
        <StatCard
          title="Estimated Cost"
          value={project.total_estimated_cost ? formatCurrency(project.total_estimated_cost, { compact: true }) : '—'}
          icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
        />
        <StatCard
          title="Created"
          value={formatDate(project.created_at, { format: 'short' })}
          icon={<Calendar className="h-5 w-5 text-muted-foreground" />}
        />
        <StatCard
          title="Last Updated"
          value={formatRelativeTime(project.updated_at)}
          icon={<Clock className="h-5 w-5 text-muted-foreground" />}
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="transformations">
            <Layers className="mr-2 h-4 w-4" />
            Transformations
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Clock className="mr-2 h-4 w-4" />
            Timeline
          </TabsTrigger>
          <TabsTrigger value="costs">
            <DollarSign className="mr-2 h-4 w-4" />
            Cost Breakdown
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transformations" className="mt-6">
          {project.transformations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.transformations.map((transform) => {
                const typeConfig = TRANSFORMATION_TYPES[transform.transformation_type as keyof typeof TRANSFORMATION_TYPES];
                return (
                  <Card key={transform.id} className="overflow-hidden">
                    <div className="aspect-video relative bg-muted">
                      {transform.output_image_url ? (
                        <Image
                          src={transform.output_image_url}
                          alt={typeConfig?.name || transform.transformation_type}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          {transform.status === 'processing' && (
                            <div className="text-center">
                              <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                              <p className="text-sm text-muted-foreground">Processing...</p>
                            </div>
                          )}
                          {transform.status === 'failed' && (
                            <p className="text-sm text-destructive">Failed</p>
                          )}
                          {transform.status === 'pending' && (
                            <p className="text-sm text-muted-foreground">Pending</p>
                          )}
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-medium flex items-center gap-2">
                            <span>{typeConfig?.icon}</span>
                            {typeConfig?.name || transform.transformation_type}
                          </h3>
                          {transform.style_preset && (
                            <p className="text-sm text-muted-foreground">
                              {transform.style_preset.name}
                            </p>
                          )}
                        </div>
                        {transform.status === 'completed' && transform.output_image_url && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedTransformation(transform.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      {transform.estimated_cost && (
                        <p className="text-sm text-muted-foreground mt-2">
                          Est. {formatCurrency(transform.estimated_cost)}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatRelativeTime(transform.created_at)}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={<Wand2 className="h-8 w-8 text-muted-foreground" />}
                title="No transformations yet"
                description="Create your first transformation to visualize changes to your home"
                action={{
                  label: 'Create Transformation',
                  href: `/projects/${projectId}/transform`,
                }}
              />
            </Card>
          )}
        </TabsContent>

        <TabsContent value="timeline" className="mt-6">
          {project.transformations.length > 0 ? (
            <Card>
              <CardContent className="pt-6">
                <ProjectTimeline
                  phases={project.transformations.map((t, i) => ({
                    id: t.id,
                    name: TRANSFORMATION_TYPES[t.transformation_type as keyof typeof TRANSFORMATION_TYPES]?.name || t.transformation_type,
                    status: t.status === 'completed' ? 'completed' : t.status === 'processing' ? 'active' : 'pending',
                    transformationIcon: TRANSFORMATION_TYPES[t.transformation_type as keyof typeof TRANSFORMATION_TYPES]?.icon,
                    cost: t.estimated_cost,
                  }))}
                  showCosts
                />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <EmptyState
                title="No timeline yet"
                description="Timeline will appear as you add transformations"
              />
            </Card>
          )}
        </TabsContent>

        <TabsContent value="costs" className="mt-6">
          {project.total_estimated_cost ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Total Estimated Cost</CardTitle>
                </CardHeader>
                <CardContent>
                  <CostRangeDisplay
                    range={{
                      low: Math.round(project.total_estimated_cost * 0.85),
                      mid: project.total_estimated_cost,
                      high: Math.round(project.total_estimated_cost * 1.2),
                    }}
                    size="lg"
                    variant="expanded"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>By Transformation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {project.transformations
                      .filter((t) => t.estimated_cost)
                      .map((t) => {
                        const typeConfig = TRANSFORMATION_TYPES[t.transformation_type as keyof typeof TRANSFORMATION_TYPES];
                        return (
                          <div key={t.id} className="flex items-center justify-between py-2 border-b last:border-0">
                            <div className="flex items-center gap-2">
                              <span>{typeConfig?.icon}</span>
                              <span className="font-medium">{typeConfig?.name}</span>
                            </div>
                            <span className="font-medium">{formatCurrency(t.estimated_cost!)}</span>
                          </div>
                        );
                      })}
                  </div>
                </CardContent>
              </Card>

              <CostDisclaimer />
            </div>
          ) : (
            <Card>
              <EmptyState
                title="No cost estimates yet"
                description="Cost estimates will appear as you add transformations"
              />
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
