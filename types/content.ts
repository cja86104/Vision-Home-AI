// ============================================================================
// Solo Founder OS - Content Types
// Posts, Scheduling, and Content Calendar
// ============================================================================

export type ContentType =
  | 'post'
  | 'article'
  | 'thread'
  | 'newsletter'
  | 'video_script'
  | 'podcast_notes';

export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export type ContentPlatform =
  | 'twitter'
  | 'linkedin'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'medium'
  | 'substack'
  | 'blog';

export type IdeaPriority = 'low' | 'medium' | 'high';
export type IdeaStatus = 'backlog' | 'planning' | 'in_progress' | 'done';

export interface ContentEngagement {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
}

export interface ContentPost {
  id: string;
  workspace_id: string;
  title: string;
  content: string | null;
  content_type: ContentType;
  media_urls: string[];
  thumbnail_url: string | null;
  status: ContentStatus;
  scheduled_at: string | null;
  published_at: string | null;
  platforms: ContentPlatform[];
  platform_posts: Record<ContentPlatform, string>;
  tags: string[];
  category: string | null;
  slug: string | null;
  meta_description: string | null;
  author_id: string | null;
  engagement: ContentEngagement;
  is_ai_generated: boolean;
  ai_prompt: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ContentPostWithAuthor extends ContentPost {
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export interface ContentIdea {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  content_type: ContentType;
  priority: IdeaPriority;
  status: IdeaStatus;
  tags: string[];
  post_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContentTemplate {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  content_type: ContentType;
  template_content: string;
  variables: string[];
  category: string | null;
  is_public: boolean;
  use_count: number;
  created_at: string;
  updated_at: string;
}

// Input types
export interface CreatePostInput {
  title: string;
  content?: string;
  content_type?: ContentType;
  media_urls?: string[];
  thumbnail_url?: string;
  status?: ContentStatus;
  scheduled_at?: string;
  platforms?: ContentPlatform[];
  platform_posts?: Record<ContentPlatform, string>;
  tags?: string[];
  category?: string;
  slug?: string;
  meta_description?: string;
  is_ai_generated?: boolean;
  ai_prompt?: string;
}

export interface UpdatePostInput extends Partial<CreatePostInput> {
  published_at?: string;
  engagement?: Partial<ContentEngagement>;
}

export interface CreateIdeaInput {
  title: string;
  description?: string;
  content_type?: ContentType;
  priority?: IdeaPriority;
  tags?: string[];
}

export interface CreateTemplateInput {
  name: string;
  description?: string;
  content_type?: ContentType;
  template_content: string;
  variables?: string[];
  category?: string;
}

// Filter types
export interface ContentFilters {
  search?: string;
  status?: ContentStatus | ContentStatus[];
  content_type?: ContentType | ContentType[];
  platforms?: ContentPlatform[];
  tags?: string[];
  author_id?: string;
  date_from?: string;
  date_to?: string;
}

// Calendar types
export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  content_type: ContentType;
  status: ContentStatus;
  platforms: ContentPlatform[];
}

export interface CalendarDay {
  date: Date;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  isToday: boolean;
}

// Stats types
export interface ContentStats {
  total_posts: number;
  draft_count: number;
  scheduled_count: number;
  published_count: number;
  published_last_week: number;
  published_last_month: number;
  total_views: number;
  total_likes: number;
  total_shares: number;
}

// Utility functions
export function getContentTypeIcon(type: ContentType): string {
  const icons: Record<ContentType, string> = {
    post: '📝',
    article: '📰',
    thread: '🧵',
    newsletter: '📧',
    video_script: '🎬',
    podcast_notes: '🎙️',
  };
  return icons[type];
}

export function getContentTypeLabel(type: ContentType): string {
  const labels: Record<ContentType, string> = {
    post: 'Post',
    article: 'Article',
    thread: 'Thread',
    newsletter: 'Newsletter',
    video_script: 'Video Script',
    podcast_notes: 'Podcast Notes',
  };
  return labels[type];
}

export function getStatusColor(status: ContentStatus): string {
  const colors: Record<ContentStatus, string> = {
    draft: 'bg-gray-500',
    scheduled: 'bg-blue-500',
    published: 'bg-green-500',
    archived: 'bg-amber-500',
  };
  return colors[status];
}

export function getStatusLabel(status: ContentStatus): string {
  const labels: Record<ContentStatus, string> = {
    draft: 'Draft',
    scheduled: 'Scheduled',
    published: 'Published',
    archived: 'Archived',
  };
  return labels[status];
}

export function getPlatformIcon(platform: ContentPlatform): string {
  const icons: Record<ContentPlatform, string> = {
    twitter: '𝕏',
    linkedin: 'in',
    facebook: 'f',
    instagram: '📷',
    tiktok: '♪',
    youtube: '▶️',
    medium: 'M',
    substack: '📬',
    blog: '🌐',
  };
  return icons[platform];
}

export function getPlatformLabel(platform: ContentPlatform): string {
  const labels: Record<ContentPlatform, string> = {
    twitter: 'Twitter/X',
    linkedin: 'LinkedIn',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    medium: 'Medium',
    substack: 'Substack',
    blog: 'Blog',
  };
  return labels[platform];
}

export function getPriorityColor(priority: IdeaPriority): string {
  const colors: Record<IdeaPriority, string> = {
    low: 'bg-gray-500',
    medium: 'bg-amber-500',
    high: 'bg-red-500',
  };
  return colors[priority];
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

export function extractVariables(template: string): string[] {
  const matches = template.match(/\{\{([^}]+)\}\}/g) || [];
  return matches.map((m) => m.replace(/\{\{|\}\}/g, '').trim());
}

export function applyTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
  }
  return result;
}
