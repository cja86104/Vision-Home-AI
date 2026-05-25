// ============================================================================
// Solo Founder OS - Activity Logger
// Centralized activity and audit logging utilities
// ============================================================================

import { SupabaseClient } from '@supabase/supabase-js';
import {
  Activity,
  ActivityWithActor,
  AuditLog,
  CreateActivityInput,
  CreateAuditLogInput,
  ActivityFilters,
  AuditLogFilters,
  ActivityCategory,
} from '@/types/activity';

// ============================================================================
// Activity Logging
// ============================================================================

/**
 * Log a user activity
 */
export async function logActivity(
  supabase: SupabaseClient,
  input: CreateActivityInput
): Promise<{ activity: Activity | null; error: string | null }> {
  try {
    const { data, error } = await (supabase as any)
      .from('activities')
      .insert({
        workspace_id: input.workspace_id,
        actor_id: input.actor_id,
        actor_type: input.actor_type || 'user',
        action: input.action,
        resource_type: input.resource_type,
        resource_id: input.resource_id,
        resource_name: input.resource_name,
        contact_id: input.contact_id,
        description: input.description,
        metadata: input.metadata || {},
        category: input.category || 'general',
        is_system: input.is_system || false,
      })
      .select()
      .single();

    if (error) throw error;
    return { activity: data, error: null };
  } catch (err) {
    console.error('Error logging activity:', err);
    return { activity: null, error: 'Failed to log activity' };
  }
}

/**
 * Log a system activity (no user actor)
 */
export async function logSystemActivity(
  supabase: SupabaseClient,
  workspaceId: string,
  action: string,
  resourceType: string,
  options: {
    resourceId?: string;
    resourceName?: string;
    description?: string;
    metadata?: Record<string, unknown>;
    category?: ActivityCategory;
  } = {}
): Promise<void> {
  await logActivity(supabase, {
    workspace_id: workspaceId,
    actor_type: 'system',
    action,
    resource_type: resourceType,
    resource_id: options.resourceId,
    resource_name: options.resourceName,
    description: options.description,
    metadata: options.metadata,
    category: options.category,
    is_system: true,
  });
}

// ============================================================================
// Audit Logging
// ============================================================================

/**
 * Log an audit event
 */
export async function logAuditEvent(
  supabase: SupabaseClient,
  input: CreateAuditLogInput
): Promise<{ audit: AuditLog | null; error: string | null }> {
  try {
    const { data, error } = await (supabase as any)
      .from('audit_logs')
      .insert({
        workspace_id: input.workspace_id,
        user_id: input.user_id,
        user_email: input.user_email,
        event_type: input.event_type,
        event_category: input.event_category,
        description: input.description,
        resource_type: input.resource_type,
        resource_id: input.resource_id,
        metadata: input.metadata || {},
        ip_address: input.ip_address,
        user_agent: input.user_agent,
        severity: input.severity || 'info',
      })
      .select()
      .single();

    if (error) throw error;
    return { audit: data, error: null };
  } catch (err) {
    console.error('Error logging audit event:', err);
    return { audit: null, error: 'Failed to log audit event' };
  }
}

// ============================================================================
// Query Functions
// ============================================================================

/**
 * Get activities for a workspace
 */
export async function getActivities(
  supabase: SupabaseClient,
  workspaceId: string,
  filters?: ActivityFilters,
  options: { page?: number; pageSize?: number } = {}
): Promise<{
  activities: ActivityWithActor[];
  total: number;
  error: string | null;
}> {
  try {
    const page = options.page || 1;
    const pageSize = options.pageSize || 20;
    const offset = (page - 1) * pageSize;

    let query = supabase
      .from('activities')
      .select(
        `
        *,
        actor:actor_id (
          id,
          full_name:profiles(full_name),
          avatar_url:profiles(avatar_url)
        )
      `,
        { count: 'exact' }
      )
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1);

    // Apply filters
    if (filters?.category) {
      if (Array.isArray(filters.category)) {
        query = query.in('category', filters.category);
      } else {
        query = query.eq('category', filters.category);
      }
    }

    if (filters?.resource_type) {
      query = query.eq('resource_type', filters.resource_type);
    }

    if (filters?.actor_id) {
      query = query.eq('actor_id', filters.actor_id);
    }

    if (filters?.action) {
      query = query.eq('action', filters.action);
    }

    if (filters?.dateFrom) {
      query = query.gte('created_at', filters.dateFrom);
    }

    if (filters?.dateTo) {
      query = query.lte('created_at', filters.dateTo);
    }

    if (filters?.search) {
      query = query.or(
        `description.ilike.%${filters.search}%,resource_name.ilike.%${filters.search}%`
      );
    }

    const { data, count, error } = await query;

    if (error) throw error;

    // Transform actor data
    const activities: ActivityWithActor[] = (data || []).map((activity: any) => ({
      ...activity,
      actor: activity.actor
        ? {
            id: activity.actor.id,
            full_name: activity.actor.full_name?.full_name || null,
            avatar_url: activity.actor.avatar_url?.avatar_url || null,
            email: '', // Email not included in join
          }
        : null,
    }));

    return { activities, total: count || 0, error: null };
  } catch (err) {
    console.error('Error fetching activities:', err);
    return { activities: [], total: 0, error: 'Failed to fetch activities' };
  }
}

/**
 * Get activities for a specific resource
 */
export async function getResourceActivities(
  supabase: SupabaseClient,
  workspaceId: string,
  resourceType: string,
  resourceId: string,
  limit: number = 10
): Promise<ActivityWithActor[]> {
  try {
    const { data, error } = await (supabase as any)
      .from('activities')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('resource_type', resourceType)
      .eq('resource_id', resourceId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching resource activities:', err);
    return [];
  }
}

/**
 * Get activities for a specific contact
 */
export async function getContactActivities(
  supabase: SupabaseClient,
  workspaceId: string,
  contactId: string,
  limit: number = 20
): Promise<ActivityWithActor[]> {
  try {
    const { data, error } = await (supabase as any)
      .from('activities')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching contact activities:', err);
    return [];
  }
}

/**
 * Get audit logs for a workspace
 */
export async function getAuditLogs(
  supabase: SupabaseClient,
  workspaceId: string,
  filters?: AuditLogFilters,
  options: { page?: number; pageSize?: number } = {}
): Promise<{
  logs: AuditLog[];
  total: number;
  error: string | null;
}> {
  try {
    const page = options.page || 1;
    const pageSize = options.pageSize || 50;
    const offset = (page - 1) * pageSize;

    let query = supabase
      .from('audit_logs')
      .select('*', { count: 'exact' })
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1);

    // Apply filters
    if (filters?.event_category) {
      if (Array.isArray(filters.event_category)) {
        query = query.in('event_category', filters.event_category);
      } else {
        query = query.eq('event_category', filters.event_category);
      }
    }

    if (filters?.event_type) {
      query = query.eq('event_type', filters.event_type);
    }

    if (filters?.user_id) {
      query = query.eq('user_id', filters.user_id);
    }

    if (filters?.severity) {
      if (Array.isArray(filters.severity)) {
        query = query.in('severity', filters.severity);
      } else {
        query = query.eq('severity', filters.severity);
      }
    }

    if (filters?.dateFrom) {
      query = query.gte('created_at', filters.dateFrom);
    }

    if (filters?.dateTo) {
      query = query.lte('created_at', filters.dateTo);
    }

    if (filters?.search) {
      query = query.ilike('description', `%${filters.search}%`);
    }

    const { data, count, error } = await query;

    if (error) throw error;

    return { logs: data || [], total: count || 0, error: null };
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    return { logs: [], total: 0, error: 'Failed to fetch audit logs' };
  }
}

// ============================================================================
// Activity Summary
// ============================================================================

export interface ActivitySummary {
  total: number;
  byCategory: Record<string, number>;
  byAction: Record<string, number>;
  recentActors: { actor_id: string; count: number }[];
  todayCount: number;
  weekCount: number;
}

/**
 * Get activity summary for a workspace
 */
export async function getActivitySummary(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<ActivitySummary | null> {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const { data: activities, error } = await (supabase as any)
      .from('activities')
      .select('category, action, actor_id, created_at')
      .eq('workspace_id', workspaceId)
      .gte('created_at', startOfWeek.toISOString());

    if (error) throw error;
    if (!activities) return null;

    const summary: ActivitySummary = {
      total: activities.length,
      byCategory: {},
      byAction: {},
      recentActors: [],
      todayCount: 0,
      weekCount: activities.length,
    };

    const actorCounts: Record<string, number> = {};

    activities.forEach((activity) => {
      // Count by category
      summary.byCategory[activity.category] =
        (summary.byCategory[activity.category] || 0) + 1;

      // Count by action
      summary.byAction[activity.action] =
        (summary.byAction[activity.action] || 0) + 1;

      // Count today
      if (new Date(activity.created_at) >= startOfToday) {
        summary.todayCount++;
      }

      // Count by actor
      if (activity.actor_id) {
        actorCounts[activity.actor_id] = (actorCounts[activity.actor_id] || 0) + 1;
      }
    });

    // Top actors
    summary.recentActors = Object.entries(actorCounts)
      .map(([actor_id, count]) => ({ actor_id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return summary;
  } catch (err) {
    console.error('Error fetching activity summary:', err);
    return null;
  }
}
