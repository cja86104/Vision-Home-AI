'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Camera,
  Calendar,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
  Trash2,
  ImageIcon,
  Loader2,
  CheckCircle,
  Circle,
  Play,
  Layers,
  Eye,
  X,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PageHeader } from '@/components/ui/section-header';
import { ImageUpload } from '@/components/ui/image-upload';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatDate, formatRelativeTime } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface ProgressPhoto {
  id: string;
  imageUrl: string;
  caption?: string;
  phase: string;
  takenAt: string;
  createdAt: string;
}

interface ProjectProgress {
  id: string;
  projectId: string;
  projectName: string;
  originalImageUrl: string;
  visualizationUrl?: string;
  startDate: string;
  estimatedEndDate?: string;
  currentPhase: string;
  phases: {
    id: string;
    name: string;
    status: 'completed' | 'in_progress' | 'pending';
    completedAt?: string;
  }[];
  photos: ProgressPhoto[];
  completionPercentage: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const DEFAULT_PHASES = [
  { id: 'planning', name: 'Planning & Permits' },
  { id: 'demolition', name: 'Demolition' },
  { id: 'foundation', name: 'Foundation/Prep' },
  { id: 'construction', name: 'Construction' },
  { id: 'finishing', name: 'Finishing' },
  { id: 'landscaping', name: 'Landscaping' },
  { id: 'complete', name: 'Complete' },
];

// =============================================================================
// PROGRESS TRACKER PAGE
// =============================================================================

export default function ProgressTrackerPage() {
  const [projects, setProjects] = React.useState<ProjectProgress[]>([]);
  const [selectedProject, setSelectedProject] = React.useState<ProjectProgress | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAddingPhoto, setIsAddingPhoto] = React.useState(false);
  const [isCreatingTracker, setIsCreatingTracker] = React.useState(false);
  const [viewingPhoto, setViewingPhoto] = React.useState<ProgressPhoto | null>(null);
  const [comparisonMode, setComparisonMode] = React.useState(false);

  // Fetch projects with progress
  React.useEffect(() => {
    async function fetchProjects() {
      setIsLoading(true);
      try {
        const res = await fetch('/api/progress-tracker');
        if (res.ok) {
          const data = await res.json();
          setProjects(data.projects || []);
          if (data.projects?.length > 0 && !selectedProject) {
            setSelectedProject(data.projects[0]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch progress:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProjects();
  }, []);

  // Add photo
  const handleAddPhoto = async (photoData: {
    imageUrl: string;
    caption: string;
    phase: string;
  }) => {
    if (!selectedProject) return;

    try {
      const res = await fetch(`/api/progress-tracker/${selectedProject.id}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(photoData),
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedProject((prev) =>
          prev
            ? { ...prev, photos: [...prev.photos, data.photo] }
            : prev
        );
        setProjects((prev) =>
          prev.map((p) =>
            p.id === selectedProject.id
              ? { ...p, photos: [...p.photos, data.photo] }
              : p
          )
        );
        toast.success({ title: 'Photo added!' });
        setIsAddingPhoto(false);
      }
    } catch (error) {
      toast.error({ title: 'Failed to add photo' });
    }
  };

  // Delete photo
  const handleDeletePhoto = async (photoId: string) => {
    if (!selectedProject || !confirm('Delete this photo?')) return;

    try {
      await fetch(`/api/progress-tracker/${selectedProject.id}/photos/${photoId}`, {
        method: 'DELETE',
      });

      setSelectedProject((prev) =>
        prev
          ? { ...prev, photos: prev.photos.filter((p) => p.id !== photoId) }
          : prev
      );
      toast.success({ title: 'Photo deleted' });
    } catch (error) {
      toast.error({ title: 'Failed to delete photo' });
    }
  };

  // Share progress
  const handleShare = async () => {
    if (!selectedProject) return;

    try {
      const res = await fetch(`/api/progress-tracker/${selectedProject.id}/share`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        await navigator.clipboard.writeText(data.shareUrl);
        toast.success({ title: 'Share link copied to clipboard!' });
      }
    } catch (error) {
      toast.error({ title: 'Failed to create share link' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader
          title="Progress Tracker"
          description="Document your renovation journey and compare against your vision"
        />
        <Button onClick={() => setIsCreatingTracker(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Tracker
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Camera className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No progress trackers yet</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              Create a tracker to document your renovation progress with photos 
              and compare against your AI visualization
            </p>
            <Button onClick={() => setIsCreatingTracker(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Tracker
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Project Selector Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your Projects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-lg p-2 text-left transition-colors',
                      selectedProject?.id === project.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    )}
                  >
                    <div className="relative h-10 w-10 rounded-md overflow-hidden bg-muted shrink-0">
                      <Image
                        src={project.originalImageUrl}
                        alt={project.projectName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{project.projectName}</p>
                      <p className={cn(
                        'text-xs',
                        selectedProject?.id === project.id
                          ? 'text-primary-foreground/70'
                          : 'text-muted-foreground'
                      )}>
                        {project.completionPercentage}% complete
                      </p>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          {selectedProject && (
            <div className="lg:col-span-3 space-y-6">
              {/* Progress Overview */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold">{selectedProject.projectName}</h2>
                      <p className="text-sm text-muted-foreground">
                        Started {formatDate(selectedProject.startDate)}
                        {selectedProject.estimatedEndDate && (
                          <> • Est. completion {formatDate(selectedProject.estimatedEndDate)}</>
                        )}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setComparisonMode(!comparisonMode)}
                      >
                        <Layers className="mr-2 h-4 w-4" />
                        {comparisonMode ? 'Hide' : 'Compare'}
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                      </Button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span>Overall Progress</span>
                      <span className="font-medium">{selectedProject.completionPercentage}%</span>
                    </div>
                    <Progress value={selectedProject.completionPercentage} className="h-2" />
                  </div>

                  {/* Phases Timeline */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    {selectedProject.phases.map((phase, index) => (
                      <React.Fragment key={phase.id}>
                        <div className={cn(
                          'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm whitespace-nowrap',
                          phase.status === 'completed' && 'bg-green-100 text-green-700',
                          phase.status === 'in_progress' && 'bg-blue-100 text-blue-700',
                          phase.status === 'pending' && 'bg-muted text-muted-foreground'
                        )}>
                          {phase.status === 'completed' ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : phase.status === 'in_progress' ? (
                            <Play className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                          {phase.name}
                        </div>
                        {index < selectedProject.phases.length - 1 && (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Comparison View */}
              {comparisonMode && selectedProject.visualizationUrl && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Vision vs Reality</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">AI Visualization</p>
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                          <Image
                            src={selectedProject.visualizationUrl}
                            alt="Visualization"
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Latest Progress Photo
                        </p>
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                          {selectedProject.photos.length > 0 ? (
                            <Image
                              src={selectedProject.photos[selectedProject.photos.length - 1].imageUrl}
                              alt="Latest progress"
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full">
                              <p className="text-sm text-muted-foreground">No photos yet</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Photo Timeline */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Photo Timeline</CardTitle>
                  <Button size="sm" onClick={() => setIsAddingPhoto(true)}>
                    <Camera className="mr-2 h-4 w-4" />
                    Add Photo
                  </Button>
                </CardHeader>
                <CardContent>
                  {selectedProject.photos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <ImageIcon className="h-10 w-10 text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground mb-3">
                        No progress photos yet
                      </p>
                      <Button variant="outline" size="sm" onClick={() => setIsAddingPhoto(true)}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload First Photo
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {selectedProject.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="group relative aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer"
                          onClick={() => setViewingPhoto(photo)}
                        >
                          <Image
                            src={photo.imageUrl}
                            alt={photo.caption || 'Progress photo'}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                            <p className="text-xs text-white font-medium truncate">
                              {photo.caption || photo.phase}
                            </p>
                            <p className="text-xs text-white/70">
                              {formatRelativeTime(photo.takenAt)}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePhoto(photo.id);
                            }}
                            className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Add Photo Dialog */}
      <AddPhotoDialog
        open={isAddingPhoto}
        onClose={() => setIsAddingPhoto(false)}
        onSubmit={handleAddPhoto}
        phases={DEFAULT_PHASES}
      />

      {/* Create Tracker Dialog */}
      <CreateTrackerDialog
        open={isCreatingTracker}
        onClose={() => setIsCreatingTracker(false)}
        onCreated={(project) => {
          setProjects((prev) => [...prev, project]);
          setSelectedProject(project);
          setIsCreatingTracker(false);
        }}
      />

      {/* Photo Viewer */}
      {viewingPhoto && (
        <Dialog open={!!viewingPhoto} onOpenChange={() => setViewingPhoto(null)}>
          <DialogContent className="max-w-3xl">
            <div className="relative aspect-video">
              <Image
                src={viewingPhoto.imageUrl}
                alt={viewingPhoto.caption || 'Progress photo'}
                fill
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{viewingPhoto.caption || 'Progress Photo'}</p>
                <p className="text-sm text-muted-foreground">
                  {viewingPhoto.phase} • {formatDate(viewingPhoto.takenAt)}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={viewingPhoto.imageUrl} download>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </a>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// =============================================================================
// ADD PHOTO DIALOG
// =============================================================================

function AddPhotoDialog({
  open,
  onClose,
  onSubmit,
  phases,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { imageUrl: string; caption: string; phase: string }) => void;
  phases: { id: string; name: string }[];
}) {
  const [imageUrl, setImageUrl] = React.useState('');
  const [caption, setCaption] = React.useState('');
  const [phase, setPhase] = React.useState('');
  const [isUploading, setIsUploading] = React.useState(false);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/progress-tracker/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setImageUrl(data.url);
        return { url: data.url, path: data.path };
      }
      throw new Error('Upload failed');
    } catch (error) {
      toast.error({ title: 'Failed to upload image' });
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!imageUrl || !phase) return;
    onSubmit({ imageUrl, caption, phase });
    setImageUrl('');
    setCaption('');
    setPhase('');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Progress Photo</DialogTitle>
          <DialogDescription>
            Document your renovation progress with a photo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <ImageUpload
            value={imageUrl}
            onChange={(url) => setImageUrl(url || '')}
            onUpload={handleUpload}
          />

          <div className="space-y-2">
            <Label>Phase</Label>
            <Select value={phase} onValueChange={setPhase}>
              <SelectTrigger>
                <SelectValue placeholder="Select phase" />
              </SelectTrigger>
              <SelectContent>
                {phases.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Caption (optional)</Label>
            <Input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Describe what's in this photo..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!imageUrl || !phase || isUploading}>
            Add Photo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// CREATE TRACKER DIALOG
// =============================================================================

function CreateTrackerDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (project: ProjectProgress) => void;
}) {
  const [selectedProjectId, setSelectedProjectId] = React.useState('');
  const [projects, setProjects] = React.useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      fetch('/api/projects?limit=50')
        .then((res) => res.json())
        .then((data) => setProjects(data.projects || []))
        .catch(console.error);
    }
  }, [open]);

  const handleCreate = async () => {
    if (!selectedProjectId) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/progress-tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: selectedProjectId }),
      });

      if (res.ok) {
        const data = await res.json();
        onCreated(data.tracker);
        toast.success({ title: 'Progress tracker created!' });
      }
    } catch (error) {
      toast.error({ title: 'Failed to create tracker' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Progress Tracker</DialogTitle>
          <DialogDescription>
            Select a project to track its renovation progress
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Label>Project</Label>
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!selectedProjectId || isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            Create Tracker
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
