'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Wand2,
  FolderOpen,
  TrendingUp,
  DollarSign,
  Calendar,
  ArrowRight,
  Sparkles,
  Calculator,
  Palette,
  Clock,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard, StatGroup } from '@/components/ui/stat-card';
import { PageHeader, SectionHeader, EmptyState } from '@/components/ui/section-header';
import { ProjectCard, ProjectCardSkeleton } from '@/components/projects/project-card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils/format';

// =============================================================================
// TYPES
// =============================================================================

interface DashboardStats {
  totalProjects: number;
  totalTransformations: number;
  transformationsThisMonth: number;
  estimatedSavings: number;
  dailyUsage: {
    used: number;
    limit: number;
    resetsAt: string;
  };
}

interface RecentProject {
  id: string;
  name: string;
  imageUrl?: string;
  status: 'active' | 'archived' | 'completed';
  transformationCount: number;
  totalCost?: number;
  lastUpdated: string;
  address?: string;
}

interface RecentActivity {
  id: string;
  type: 'transformation' | 'project' | 'estimate';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

// =============================================================================
// QUICK ACTIONS
// =============================================================================

const QUICK_ACTIONS = [
  {
    title: 'New Project',
    description: 'Upload a photo and start visualizing',
    href: '/projects/new',
    icon: Plus,
    color: 'bg-primary text-primary-foreground',
  },
  {
    title: 'Quick Transform',
    description: 'Transform an existing project',
    href: '/transform',
    icon: Wand2,
    color: 'bg-purple-500 text-white',
  },
  {
    title: 'Style Library',
    description: 'Browse design presets',
    href: '/styles',
    icon: Palette,
    color: 'bg-pink-500 text-white',
  },
  {
    title: 'Cost Estimator',
    description: 'Calculate renovation costs',
    href: '/estimator',
    icon: Calculator,
    color: 'bg-green-500 text-white',
  },
];

// =============================================================================
// DASHBOARD PAGE
// =============================================================================

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = React.useState<RecentProject[]>([]);
  const [recentActivity, setRecentActivity] = React.useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Fetch dashboard data
  React.useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      try {
        const [statsRes, projectsRes, activityRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/projects?limit=6'),
          fetch('/api/dashboard/activity?limit=5'),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          setRecentProjects(projectsData.projects || []);
        }

        if (activityRes.ok) {
          const activityData = await activityRes.json();
          setRecentActivity(activityData.activities || []);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's an overview of your home visualization projects."
        actions={
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <StatGroup columns={4}>
        <StatCard
          title="Total Projects"
          value={stats?.totalProjects ?? '—'}
          icon={<FolderOpen className="h-5 w-5 text-muted-foreground" />}
          description="All time"
        />
        <StatCard
          title="Transformations"
          value={stats?.totalTransformations ?? '—'}
          icon={<Wand2 className="h-5 w-5 text-muted-foreground" />}
          trend={stats?.transformationsThisMonth ? {
            value: stats.transformationsThisMonth,
            label: 'this month',
            direction: 'up',
          } : undefined}
        />
        <StatCard
          title="Daily Usage"
          value={stats ? `${stats.dailyUsage.used}/${stats.dailyUsage.limit}` : '—'}
          icon={<BarChart3 className="h-5 w-5 text-muted-foreground" />}
          description={stats?.dailyUsage.resetsAt ? `Resets ${formatRelativeTime(stats.dailyUsage.resetsAt)}` : undefined}
        />
        <StatCard
          title="Est. Savings"
          value={stats?.estimatedSavings ? formatCurrency(stats.estimatedSavings, { compact: true }) : '—'}
          icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
          description="vs. contractor mockups"
          variant="success"
        />
      </StatGroup>

      {/* Quick Actions */}
      <section>
        <SectionHeader title="Quick Actions" className="mb-4" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href}>
                <Card className="h-full transition-all hover:shadow-md hover:border-primary/30 cursor-pointer">
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${action.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium">{action.title}</h3>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <SectionHeader
            title="Recent Projects"
            action={{
              label: 'View All',
              href: '/projects',
            }}
          />

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[...Array(4)].map((_, i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          ) : recentProjects.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recentProjects.slice(0, 4).map((project) => (
                <ProjectCard
                  key={project.id}
                  id={project.id}
                  name={project.name}
                  imageUrl={project.imageUrl}
                  status={project.status}
                  transformationCount={project.transformationCount}
                  totalCost={project.totalCost}
                  lastUpdated={project.lastUpdated}
                  address={project.address}
                />
              ))}
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={<FolderOpen className="h-8 w-8 text-muted-foreground" />}
                title="No projects yet"
                description="Upload your first home photo to get started with AI-powered visualizations"
                action={{
                  label: 'Create First Project',
                  href: '/projects/new',
                }}
              />
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <span className="text-lg">{activity.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">{activity.description}</p>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent activity
                </p>
              )}
            </CardContent>
          </Card>

          {/* Tips Card */}
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <p className="text-sm">Use front-facing photos for best transformation results</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <p className="text-sm">Stack multiple transformations to visualize full renovations</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <p className="text-sm">Use the cost estimator to plan your budget</p>
              </div>
            </CardContent>
          </Card>

          {/* Upgrade CTA (if applicable) */}
          <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-medium">Upgrade to Business</h3>
                  <p className="text-sm text-muted-foreground">Get 4K output & more</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href="/settings/billing">
                  View Plans
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
