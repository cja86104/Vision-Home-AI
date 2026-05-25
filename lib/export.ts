// ============================================================================
// Solo Founder OS - Data Export Utilities
// ============================================================================

import { SupabaseClient } from '@supabase/supabase-js';

export type ExportFormat = 'json' | 'csv';

export type ExportableResource =
  | 'contacts'
  | 'landing_pages'
  | 'vault_items'
  | 'activities'
  | 'all';

export interface ExportOptions {
  format: ExportFormat;
  resources: ExportableResource[];
  dateFrom?: string;
  dateTo?: string;
  includeMetadata?: boolean;
}

export interface ExportResult {
  filename: string;
  data: string;
  mimeType: string;
  recordCount: number;
}

export interface ExportJob {
  id: string;
  workspace_id: string;
  user_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  options: ExportOptions;
  result_url: string | null;
  error: string | null;
  created_at: string;
  completed_at: string | null;
}

// ============================================================================
// Export Functions
// ============================================================================

export async function exportContacts(
  supabase: SupabaseClient,
  workspaceId: string,
  format: ExportFormat,
  options?: { dateFrom?: string; dateTo?: string }
): Promise<ExportResult> {
  let query = supabase
    .from('contacts')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (options?.dateFrom) {
    query = query.gte('created_at', options.dateFrom);
  }
  if (options?.dateTo) {
    query = query.lte('created_at', options.dateTo);
  }

  const { data, error } = await query;
  if (error) throw error;

  const contacts = data || [];
  const filename = `contacts_${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    return {
      filename: `${filename}.json`,
      data: JSON.stringify(contacts, null, 2),
      mimeType: 'application/json',
      recordCount: contacts.length,
    };
  }

  // CSV format
  const headers = [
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
  const csvRows = [
    headers.join(','),
    ...contacts.map((c) =>
      headers
        .map((h) => {
          const value = c[h as keyof typeof c];
          if (Array.isArray(value)) return `"${value.join(', ')}"`;
          if (typeof value === 'string' && value.includes(','))
            return `"${value}"`;
          return value ?? '';
        })
        .join(',')
    ),
  ];

  return {
    filename: `${filename}.csv`,
    data: csvRows.join('\n'),
    mimeType: 'text/csv',
    recordCount: contacts.length,
  };
}

export async function exportLandingPages(
  supabase: SupabaseClient,
  workspaceId: string,
  format: ExportFormat
): Promise<ExportResult> {
  const { data, error } = await (supabase as any)
    .from('landing_pages')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const pages = data || [];
  const filename = `landing_pages_${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    return {
      filename: `${filename}.json`,
      data: JSON.stringify(pages, null, 2),
      mimeType: 'application/json',
      recordCount: pages.length,
    };
  }

  const headers = ['name', 'slug', 'is_published', 'created_at', 'updated_at'];
  const csvRows = [
    headers.join(','),
    ...pages.map((p) =>
      headers.map((h) => p[h as keyof typeof p] ?? '').join(',')
    ),
  ];

  return {
    filename: `${filename}.csv`,
    data: csvRows.join('\n'),
    mimeType: 'text/csv',
    recordCount: pages.length,
  };
}

export async function exportVaultItems(
  supabase: SupabaseClient,
  workspaceId: string,
  format: ExportFormat
): Promise<ExportResult> {
  const { data, error } = await (supabase as any)
    .from('vault_items')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const items = data || [];
  const filename = `vault_items_${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    return {
      filename: `${filename}.json`,
      data: JSON.stringify(items, null, 2),
      mimeType: 'application/json',
      recordCount: items.length,
    };
  }

  const headers = ['title', 'language', 'description', 'tags', 'created_at'];
  const csvRows = [
    headers.join(','),
    ...items.map((item) =>
      headers
        .map((h) => {
          const value = item[h as keyof typeof item];
          if (Array.isArray(value)) return `"${value.join(', ')}"`;
          if (typeof value === 'string' && (value.includes(',') || value.includes('\n')))
            return `"${value.replace(/"/g, '""')}"`;
          return value ?? '';
        })
        .join(',')
    ),
  ];

  return {
    filename: `${filename}.csv`,
    data: csvRows.join('\n'),
    mimeType: 'text/csv',
    recordCount: items.length,
  };
}

export async function exportActivities(
  supabase: SupabaseClient,
  workspaceId: string,
  format: ExportFormat,
  options?: { dateFrom?: string; dateTo?: string }
): Promise<ExportResult> {
  let query = supabase
    .from('activities')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (options?.dateFrom) {
    query = query.gte('created_at', options.dateFrom);
  }
  if (options?.dateTo) {
    query = query.lte('created_at', options.dateTo);
  }

  const { data, error } = await query.limit(10000);
  if (error) throw error;

  const activities = data || [];
  const filename = `activities_${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    return {
      filename: `${filename}.json`,
      data: JSON.stringify(activities, null, 2),
      mimeType: 'application/json',
      recordCount: activities.length,
    };
  }

  const headers = [
    'action',
    'resource_type',
    'resource_name',
    'actor_type',
    'category',
    'description',
    'created_at',
  ];
  const csvRows = [
    headers.join(','),
    ...activities.map((a) =>
      headers
        .map((h) => {
          const value = a[h as keyof typeof a];
          if (typeof value === 'string' && value.includes(','))
            return `"${value}"`;
          return value ?? '';
        })
        .join(',')
    ),
  ];

  return {
    filename: `${filename}.csv`,
    data: csvRows.join('\n'),
    mimeType: 'text/csv',
    recordCount: activities.length,
  };
}

export async function exportAllData(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<ExportResult> {
  const [contacts, landingPages, vaultItems, activities] = await Promise.all([
    supabase
      .from('contacts')
      .select('*')
      .eq('workspace_id', workspaceId),
    supabase
      .from('landing_pages')
      .select('*')
      .eq('workspace_id', workspaceId),
    supabase
      .from('vault_items')
      .select('*')
      .eq('workspace_id', workspaceId),
    supabase
      .from('activities')
      .select('*')
      .eq('workspace_id', workspaceId)
      .limit(10000),
  ]);

  const exportData = {
    exported_at: new Date().toISOString(),
    workspace_id: workspaceId,
    contacts: contacts.data || [],
    landing_pages: landingPages.data || [],
    vault_items: vaultItems.data || [],
    activities: activities.data || [],
  };

  const totalRecords =
    (contacts.data?.length || 0) +
    (landingPages.data?.length || 0) +
    (vaultItems.data?.length || 0) +
    (activities.data?.length || 0);

  return {
    filename: `workspace_export_${new Date().toISOString().split('T')[0]}.json`,
    data: JSON.stringify(exportData, null, 2),
    mimeType: 'application/json',
    recordCount: totalRecords,
  };
}

// ============================================================================
// Download Helper
// ============================================================================

export function downloadExport(result: ExportResult): void {
  const blob = new Blob([result.data], { type: result.mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
