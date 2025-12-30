import { Suspense } from 'react';
import Link from 'next/link';
import {
  FolderOpen,
  Wand2,
  TrendingUp,
  Clock,
  Plus,
  ArrowRight,
  Image as ImageIcon,
} from 'lucide-react';
import { getCurrentUser, getCurrentProfile } from '@/lib/supabase/server';
import { createServerClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { SkeletonCard, SkeletonProjectCard } from '@/components/ui/skeleton';
import { formatRelativeTime } from '@/lib/utils/format';

// =============================================================================
// STATS SECTION
// =============================================================================

async function DashboardStats() {
  const profile = await getCurrentProfile();
  const supabase = await createServerClient();
  const user = await getCurrentUser();

  if (!user) return null;

  // Fetch stats
  const [projectsResult, transformationsResult] = await Promise.all([
    supabase
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('transformations')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
  ]);

  const projectCount = projectsResult.count ?? 0;
  const transformationCount = transformationsResult.count ?? 0;
  const dailyUsed = profile?.daily_transforms_used ?? 0;
  const dailyLimit = profile?.daily_transform_limit ?? 50;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Projects"
        value={projectCount}
        description="Active home projects"
        icon={<FolderOpen className="h-4 w-4" />}
      />
      <StatCard
        title="Transformations"
        value={transformationCount}
        description="Generated visualizations"
        icon={<Wand2 className="h-4 w-4" />}
      />
      <StatCard
        title="Daily Usage"
        value={`${dailyUsed}/${dailyLimit}`}
        description="Transforms used today"
        icon={<TrendingUp className="h-4 w-4" />}
      />
      <StatCard
        title="This Month"
        value={transformationCount}
        description="Total transformations"
        icon={<Clock className="h-4 w-4" />}
      />
    </div>
  );
}

function StatsLoading() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

// =============================================================================
// RECENT PROJECTS SECTION
// =============================================================================

async function RecentProjects() {
  const supabase = await createServerClient();
  const user = await getCurrentUser();

  if (!user) return null;

  const { data: projects } = await supabase
    .from('projects')
    .select(`
      id,
      name,
      property_address,
      original_image_url,
      status,
      created_at,
      updated_at
    `)
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(4);

  if (!projects || projects.length === 0) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
          <CardDescription>Your home visualization projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 rounded-full bg-muted p-4">
              <FolderOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2 font-semibold">No projects yet</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Start by uploading a photo of your home
            </p>
            <Button asChild>
              <Link href="/projects/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Projects</CardTitle>
          <CardDescription>Your home visualization projects</CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/projects">
            View all
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group"
            >
              <Card variant="interactive" className="overflow-hidden">
                {/* Project image */}
                <div className="relative aspect-video bg-muted">
                  {project.original_image_url ? (
                    <img
                      src={project.original_image_url}
                      alt={project.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                {/* Project info */}
                <div className="p-4">
                  <h4 className="font-medium truncate">{project.name}</h4>
                  <p className="text-sm text-muted-foreground truncate">
                    {project.property_address || 'No address'}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <StatusBadge status={project.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(new Date(project.updated_at))}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectsLoading() {
  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Projects</CardTitle>
          <CardDescription>Your home visualization projects</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonProjectCard key={i} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// QUICK ACTIONS SECTION
// =============================================================================

function QuickActions() {
  const actions = [
    {
      title: 'New Project',
      description: 'Upload a home photo to start',
      href: '/projects/new',
      icon: Plus,
    },
    {
      title: 'Quick Transform',
      description: 'Transform an existing image',
      href: '/transform',
      icon: Wand2,
    },
    {
      title: 'Style Library',
      description: 'Browse design presets',
      href: '/styles',
      icon: ImageIcon,
    },
    {
      title: 'Cost Estimator',
      description: 'Get renovation estimates',
      href: '/estimator',
      icon: TrendingUp,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks and shortcuts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{action.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// DASHBOARD PAGE
// =============================================================================

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome message */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome back!
        </h2>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your home visualization projects
        </p>
      </div>

      {/* Stats */}
      <Suspense fallback={<StatsLoading />}>
        <DashboardStats />
      </Suspense>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent projects */}
        <Suspense fallback={<ProjectsLoading />}>
          <RecentProjects />
        </Suspense>

        {/* Quick actions */}
        <QuickActions />
      </div>
    </div>
  );
}
