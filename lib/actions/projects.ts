'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ProjectStatus } from '@/types';

interface CreateProjectInput {
  name: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  originalImageUrl: string;
  originalImagePath?: string;
}

interface ProjectResult {
  success?: boolean;
  error?: string;
  projectId?: string;
}

export async function uploadProjectImage(file: File): Promise<{
  url?: string;
  path?: string;
  error?: string;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = createAdminClient();

  // Generate unique path
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${user.id}/${Date.now()}.${ext}`;

  // Convert File to ArrayBuffer for upload
  const arrayBuffer = await file.arrayBuffer();
  const buffer = new Uint8Array(arrayBuffer);

  const { error } = await supabase.storage
    .from('uploads')
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error('Upload error:', error);
    return { error: 'Failed to upload image' };
  }

  const { data: urlData } = supabase.storage
    .from('uploads')
    .getPublicUrl(path);

  return {
    url: urlData.publicUrl,
    path,
  };
}

export async function createProject(input: CreateProjectInput): Promise<ProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('projects')
    .insert({
      user_id: user.id,
      name: input.name,
      address: input.address || null,
      city: input.city || null,
      state: input.state || null,
      zip_code: input.zipCode || null,
      original_image_url: input.originalImageUrl,
      original_image_path: input.originalImagePath || null,
      status: 'active',
    })
    .select('id')
    .single();

  if (error) {
    console.error('Create project error:', error);
    return { error: 'Failed to create project' };
  }

  revalidatePath('/projects');
  revalidatePath('/dashboard');

  return { success: true, projectId: data.id };
}

export async function updateProject(
  projectId: string,
  updates: Partial<{
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    status: ProjectStatus;
  }>
): Promise<ProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();

  const { error } = await supabase
    .from('projects')
    .update({
      name: updates.name,
      address: updates.address,
      city: updates.city,
      state: updates.state,
      zip_code: updates.zipCode,
      status: updates.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Update project error:', error);
    return { error: 'Failed to update project' };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath('/projects');
  revalidatePath('/dashboard');

  return { success: true, projectId };
}

export async function deleteProject(projectId: string): Promise<ProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();
  const adminClient = createAdminClient();

  // Get project to find image paths
  const { data: project } = await supabase
    .from('projects')
    .select('original_image_path')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (!project) {
    return { error: 'Project not found' };
  }

  // Delete associated transformations' images
  const { data: transformations } = await supabase
    .from('transformations')
    .select('output_image_path')
    .eq('project_id', projectId);

  if (transformations) {
    const paths = transformations
      .map(t => t.output_image_path)
      .filter(Boolean) as string[];

    if (paths.length > 0) {
      await adminClient.storage.from('transformations').remove(paths);
    }
  }

  // Delete original image
  if (project.original_image_path) {
    await adminClient.storage.from('uploads').remove([project.original_image_path]);
  }

  // Delete project (cascades to transformations)
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Delete project error:', error);
    return { error: 'Failed to delete project' };
  }

  revalidatePath('/projects');
  revalidatePath('/dashboard');

  return { success: true };
}

export async function archiveProject(projectId: string): Promise<ProjectResult> {
  return updateProject(projectId, { status: 'archived' });
}

export async function restoreProject(projectId: string): Promise<ProjectResult> {
  return updateProject(projectId, { status: 'active' });
}
