'use client';

import { useState, useEffect, useCallback } from 'react';
import { useWorkspace } from '@/lib/workspace-context';
import { usePermissions } from '@/hooks/use-permissions';
import { ContentCalendar } from '@/components/content/content-calendar';
import { PostCard } from '@/components/content/post-card';
import { PostFormDialog } from '@/components/content/post-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText,
  Plus,
  Search,
  LayoutGrid,
  List,
  Calendar,
  RefreshCw,
  PenLine,
  Clock,
  Send,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ContentPostWithAuthor,
  ContentStatus,
  ContentType,
  CreatePostInput,
  getContentTypeLabel,
  getStatusLabel,
} from '@/types/content';

export default function ContentPage() {
  const { currentWorkspace, isLoading: workspaceLoading } = useWorkspace();
  const { can } = usePermissions();

  // Data state
  const [posts, setPosts] = useState<ContentPostWithAuthor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI state
  const [view, setView] = useState<'grid' | 'list' | 'calendar'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<ContentPostWithAuthor | null>(null);

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<ContentPostWithAuthor | null>(null);

  // Fetch posts
  const fetchPosts = useCallback(async () => {
    if (!currentWorkspace) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        workspace_id: currentWorkspace.id,
        pageSize: '100',
      });

      if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }
      if (typeFilter !== 'all') {
        params.set('content_type', typeFilter);
      }
      if (search) {
        params.set('search', search);
      }

      const response = await fetch(`/api/content/posts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      toast.error('Failed to load posts');
    } finally {
      setIsLoading(false);
    }
  }, [currentWorkspace, statusFilter, typeFilter, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Stats
  const stats = {
    total: posts.length,
    drafts: posts.filter((p) => p.status === 'draft').length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
    published: posts.filter((p) => p.status === 'published').length,
  };

  // Handlers
  const handleCreatePost = async (data: CreatePostInput) => {
    if (!currentWorkspace) return;

    try {
      const response = await fetch('/api/content/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_id: currentWorkspace.id,
          ...data,
        }),
      });

      if (!response.ok) throw new Error('Failed to create post');

      toast.success('Post created successfully');
      setFormOpen(false);
      fetchPosts();
    } catch (error) {
      toast.error('Failed to create post');
      throw error;
    }
  };

  const handleUpdatePost = async (data: CreatePostInput) => {
    if (!editingPost) return;

    try {
      const response = await fetch(`/api/content/posts/${editingPost.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update post');

      toast.success('Post updated successfully');
      setEditingPost(null);
      fetchPosts();
    } catch (error) {
      toast.error('Failed to update post');
      throw error;
    }
  };

  const handleDeletePost = async () => {
    if (!postToDelete) return;

    try {
      const response = await fetch(`/api/content/posts/${postToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete post');

      toast.success('Post deleted');
      setDeleteDialogOpen(false);
      setPostToDelete(null);
      fetchPosts();
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handlePublishPost = async (post: ContentPostWithAuthor) => {
    try {
      const response = await fetch(`/api/content/posts/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'published' }),
      });

      if (!response.ok) throw new Error('Failed to publish post');

      toast.success('Post published!');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to publish post');
    }
  };

  const handleArchivePost = async (post: ContentPostWithAuthor) => {
    try {
      const response = await fetch(`/api/content/posts/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' }),
      });

      if (!response.ok) throw new Error('Failed to archive post');

      toast.success('Post archived');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to archive post');
    }
  };

  const handleDuplicatePost = async (post: ContentPostWithAuthor) => {
    if (!currentWorkspace) return;

    try {
      const response = await fetch('/api/content/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_id: currentWorkspace.id,
          title: `${post.title} (Copy)`,
          content: post.content,
          content_type: post.content_type,
          platforms: post.platforms,
          tags: post.tags,
          category: post.category,
        }),
      });

      if (!response.ok) throw new Error('Failed to duplicate post');

      toast.success('Post duplicated');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to duplicate post');
    }
  };

  if (workspaceLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Workspace Selected</h2>
            <p className="text-muted-foreground">
              Please select a workspace to manage content.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileText className="h-8 w-8" />
            Content
          </h1>
          <p className="text-muted-foreground">
            Create, schedule, and manage your content
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchPosts} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {can('content.create') && (
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Posts</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Drafts</p>
                <p className="text-2xl font-bold">{stats.drafts}</p>
              </div>
              <PenLine className="h-8 w-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Scheduled</p>
                <p className="text-2xl font-bold">{stats.scheduled}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Published</p>
                <p className="text-2xl font-bold">{stats.published}</p>
              </div>
              <Send className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="post">Post</SelectItem>
            <SelectItem value="article">Article</SelectItem>
            <SelectItem value="thread">Thread</SelectItem>
            <SelectItem value="newsletter">Newsletter</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex border rounded-lg">
          <Button
            variant={view === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setView('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={view === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setView('list')}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={view === 'calendar' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setView('calendar')}
          >
            <Calendar className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : view === 'calendar' ? (
        <ContentCalendar
          posts={posts}
          onPostClick={(post) => setEditingPost(post)}
          onAddPost={(date) => {
            // TODO: Set initial scheduled date
            setFormOpen(true);
          }}
        />
      ) : view === 'list' ? (
        <div className="space-y-2">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No posts found</p>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                variant="list"
                onClick={(p) => setEditingPost(p)}
                onEdit={(p) => setEditingPost(p)}
                onDelete={(p) => {
                  setPostToDelete(p);
                  setDeleteDialogOpen(true);
                }}
                onPublish={handlePublishPost}
                onArchive={handleArchivePost}
                onDuplicate={handleDuplicatePost}
              />
            ))
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="py-16 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start creating content for your audience
                </p>
                <Button onClick={() => setFormOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Post
                </Button>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                variant="grid"
                onClick={(p) => setEditingPost(p)}
                onEdit={(p) => setEditingPost(p)}
                onDelete={(p) => {
                  setPostToDelete(p);
                  setDeleteDialogOpen(true);
                }}
                onDuplicate={handleDuplicatePost}
              />
            ))
          )}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <PostFormDialog
        open={formOpen || !!editingPost}
        onOpenChange={(open) => {
          if (!open) {
            setFormOpen(false);
            setEditingPost(null);
          }
        }}
        post={editingPost}
        onSubmit={editingPost ? handleUpdatePost : handleCreatePost}
      />

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{postToDelete?.title}&quot;?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePost}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
