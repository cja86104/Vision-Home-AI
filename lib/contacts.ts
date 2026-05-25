// ============================================================================
// Solo Founder OS - Contacts Utilities
// Helper functions for contact management
// ============================================================================

import { SupabaseClient } from '@supabase/supabase-js';
import {
  Contact,
  ContactFilters,
  ContactSortOptions,
  ContactStats,
  ContactSource,
  CreateContactInput,
  UpdateContactInput,
  ContactImportRow,
  ContactImportResult,
  ContactExportOptions,
} from '@/types/contacts';

// ============================================================================
// Query Builder
// ============================================================================

export function buildContactQuery(
  supabase: SupabaseClient,
  workspaceId: string,
  filters?: ContactFilters,
  sort?: ContactSortOptions
) {
  let query = supabase
    .from('contacts')
    .select('*', { count: 'exact' })
    .eq('workspace_id', workspaceId);

  if (filters) {
    // Search
    if (filters.search) {
      const search = `%${filters.search}%`;
      query = query.or(`email.ilike.${search},name.ilike.${search},company.ilike.${search}`);
    }

    // Status filter
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        query = query.in('status', filters.status);
      } else {
        query = query.eq('status', filters.status);
      }
    }

    // Source filter
    if (filters.source) {
      if (Array.isArray(filters.source)) {
        query = query.in('source', filters.source);
      } else {
        query = query.eq('source', filters.source);
      }
    }

    // Tags filter (contacts that have ALL specified tags)
    if (filters.tags && filters.tags.length > 0) {
      query = query.contains('tags', filters.tags);
    }

    // Date filters
    if (filters.createdAfter) {
      query = query.gte('created_at', filters.createdAfter);
    }
    if (filters.createdBefore) {
      query = query.lte('created_at', filters.createdBefore);
    }
    if (filters.lastSeenAfter) {
      query = query.gte('last_seen_at', filters.lastSeenAfter);
    }
    if (filters.lastSeenBefore) {
      query = query.lte('last_seen_at', filters.lastSeenBefore);
    }

    // Has fields filters
    if (filters.hasPhone) {
      query = query.not('phone', 'is', null);
    }
  }

  // Sorting
  if (sort) {
    query = query.order(sort.field, { ascending: sort.direction === 'asc' });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  return query;
}

// ============================================================================
// CRUD Operations
// ============================================================================

export async function createContact(
  supabase: SupabaseClient,
  workspaceId: string,
  input: CreateContactInput
): Promise<{ contact: Contact | null; error: string | null }> {
  try {
    const { data, error } = await (supabase as any)
      .from('contacts')
      .insert({
        workspace_id: workspaceId,
        email: input.email.toLowerCase().trim(),
        name: input.name?.trim() || null,
        phone: input.phone?.trim() || null,
        company: input.company?.trim() || null,
        job_title: input.job_title?.trim() || null,
        source: input.source || 'manual',
        source_id: input.source_id || null,
        tags: input.tags || [],
        metadata: input.metadata || {},
        custom_fields: input.custom_fields || {},
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { contact: null, error: 'A contact with this email already exists' };
      }
      throw error;
    }

    return { contact: data, error: null };
  } catch (err) {
    console.error('Error creating contact:', err);
    return { contact: null, error: 'Failed to create contact' };
  }
}

export async function updateContact(
  supabase: SupabaseClient,
  contactId: string,
  input: UpdateContactInput
): Promise<{ contact: Contact | null; error: string | null }> {
  try {
    const updateData: Record<string, unknown> = {};
    
    if (input.email !== undefined) updateData.email = input.email.toLowerCase().trim();
    if (input.name !== undefined) updateData.name = input.name?.trim() || null;
    if (input.phone !== undefined) updateData.phone = input.phone?.trim() || null;
    if (input.company !== undefined) updateData.company = input.company?.trim() || null;
    if (input.job_title !== undefined) updateData.job_title = input.job_title?.trim() || null;
    if (input.avatar_url !== undefined) updateData.avatar_url = input.avatar_url;
    if (input.tags !== undefined) updateData.tags = input.tags;
    if (input.lists !== undefined) updateData.lists = input.lists;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.metadata !== undefined) updateData.metadata = input.metadata;
    if (input.custom_fields !== undefined) updateData.custom_fields = input.custom_fields;

    const { data, error } = await (supabase as any)
      .from('contacts')
      .update(updateData)
      .eq('id', contactId)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { contact: null, error: 'A contact with this email already exists' };
      }
      throw error;
    }

    return { contact: data, error: null };
  } catch (err) {
    console.error('Error updating contact:', err);
    return { contact: null, error: 'Failed to update contact' };
  }
}

export async function deleteContact(
  supabase: SupabaseClient,
  contactId: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await (supabase as any)
      .from('contacts')
      .delete()
      .eq('id', contactId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err) {
    console.error('Error deleting contact:', err);
    return { success: false, error: 'Failed to delete contact' };
  }
}

export async function deleteContacts(
  supabase: SupabaseClient,
  contactIds: string[]
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await (supabase as any)
      .from('contacts')
      .delete()
      .in('id', contactIds);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err) {
    console.error('Error deleting contacts:', err);
    return { success: false, error: 'Failed to delete contacts' };
  }
}

// ============================================================================
// Tag Operations
// ============================================================================

export async function addTagsToContacts(
  supabase: SupabaseClient,
  contactIds: string[],
  tags: string[]
): Promise<{ success: boolean; error: string | null }> {
  try {
    // Get current tags for each contact
    const { data: contacts, error: fetchError } = await (supabase as any)
      .from('contacts')
      .select('id, tags')
      .in('id', contactIds);

    if (fetchError) throw fetchError;

    // Update each contact with merged tags
    const updates = contacts?.map((contact) => ({
      id: contact.id,
      tags: [...new Set([...(contact.tags || []), ...tags])],
    })) || [];

    for (const update of updates) {
      const { error } = await (supabase as any)
        .from('contacts')
        .update({ tags: update.tags })
        .eq('id', update.id);
      if (error) throw error;
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error adding tags:', err);
    return { success: false, error: 'Failed to add tags' };
  }
}

export async function removeTagsFromContacts(
  supabase: SupabaseClient,
  contactIds: string[],
  tags: string[]
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { data: contacts, error: fetchError } = await (supabase as any)
      .from('contacts')
      .select('id, tags')
      .in('id', contactIds);

    if (fetchError) throw fetchError;

    const updates = contacts?.map((contact) => ({
      id: contact.id,
      tags: (contact.tags || []).filter((t: string) => !tags.includes(t)),
    })) || [];

    for (const update of updates) {
      const { error } = await (supabase as any)
        .from('contacts')
        .update({ tags: update.tags })
        .eq('id', update.id);
      if (error) throw error;
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error removing tags:', err);
    return { success: false, error: 'Failed to remove tags' };
  }
}

// ============================================================================
// Stats
// ============================================================================

export async function getContactStats(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<ContactStats | null> {
  try {
    // Get total and by status
    const { data: contacts, error } = await (supabase as any)
      .from('contacts')
      .select('status, source, tags, created_at, last_seen_at')
      .eq('workspace_id', workspaceId);

    if (error) throw error;
    if (!contacts) return null;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats: ContactStats = {
      total: contacts.length,
      active: contacts.filter((c) => c.status === 'active').length,
      unsubscribed: contacts.filter((c) => c.status === 'unsubscribed').length,
      bySource: {} as Record<ContactSource, number>,
      byTag: [],
      recentlyAdded: contacts.filter((c) => new Date(c.created_at) > sevenDaysAgo).length,
      recentlyActive: contacts.filter(
        (c) => c.last_seen_at && new Date(c.last_seen_at) > thirtyDaysAgo
      ).length,
    };

    // Count by source
    contacts.forEach((c) => {
      stats.bySource[c.source as ContactSource] =
        (stats.bySource[c.source as ContactSource] || 0) + 1;
    });

    // Count by tag
    const tagCounts: Record<string, number> = {};
    contacts.forEach((c) => {
      (c.tags || []).forEach((tag: string) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    stats.byTag = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);

    return stats;
  } catch (err) {
    console.error('Error fetching contact stats:', err);
    return null;
  }
}

// ============================================================================
// Import/Export
// ============================================================================

export async function importContacts(
  supabase: SupabaseClient,
  workspaceId: string,
  rows: ContactImportRow[]
): Promise<ContactImportResult> {
  const result: ContactImportResult = {
    total: rows.length,
    created: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    
    // Validate email
    if (!row.email || !isValidEmail(row.email)) {
      result.errors.push({
        row: i + 1,
        email: row.email || 'missing',
        error: 'Invalid or missing email',
      });
      result.skipped++;
      continue;
    }

    const tags = row.tags
      ? row.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    try {
      const { data: existing } = await (supabase as any)
        .from('contacts')
        .select('id')
        .eq('workspace_id', workspaceId)
        .eq('email', row.email.toLowerCase())
        .single();

      if (existing) {
        // Update existing
        await (supabase as any)
          .from('contacts')
          .update({
            name: row.name || null,
            phone: row.phone || null,
            company: row.company || null,
            job_title: row.job_title || null,
            tags,
          })
          .eq('id', existing.id);
        result.updated++;
      } else {
        // Create new
        await (supabase as any).from('contacts').insert({
          workspace_id: workspaceId,
          email: row.email.toLowerCase(),
          name: row.name || null,
          phone: row.phone || null,
          company: row.company || null,
          job_title: row.job_title || null,
          tags,
          source: 'import',
        });
        result.created++;
      }
    } catch (err) {
      result.errors.push({
        row: i + 1,
        email: row.email,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      result.skipped++;
    }
  }

  return result;
}

export async function exportContacts(
  supabase: SupabaseClient,
  workspaceId: string,
  options: ContactExportOptions
): Promise<string> {
  const query = buildContactQuery(supabase, workspaceId, options.filters);
  const { data: contacts, error } = await query;

  if (error) throw error;
  if (!contacts) return '';

  const fields = options.fields || [
    'email',
    'name',
    'phone',
    'company',
    'job_title',
    'source',
    'status',
    'tags',
    'created_at',
  ];

  if (options.format === 'json') {
    const exportData = contacts.map((c) => {
      const row: Record<string, unknown> = {};
      fields.forEach((field) => {
        row[field] = c[field];
      });
      if (options.includeMetadata) {
        row.metadata = c.metadata;
        row.custom_fields = c.custom_fields;
      }
      return row;
    });
    return JSON.stringify(exportData, null, 2);
  }

  // CSV format
  const header = fields.join(',');
  const rows = contacts.map((c) =>
    fields
      .map((field) => {
        const value = c[field];
        if (Array.isArray(value)) return `"${value.join(', ')}"`;
        if (typeof value === 'string' && value.includes(','))
          return `"${value}"`;
        return value ?? '';
      })
      .join(',')
  );

  return [header, ...rows].join('\n');
}

// ============================================================================
// Utilities
// ============================================================================

export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function parseCSV(csvText: string): ContactImportRow[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const rows: ContactImportRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: ContactImportRow = { email: '' };

    headers.forEach((header, index) => {
      if (values[index]) {
        row[header] = values[index].trim();
      }
    });

    if (row.email) {
      rows.push(row);
    }
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);

  return result.map((s) => s.replace(/^"|"$/g, ''));
}
