'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { cancelTransformation as cancelFalRequest } from '@/lib/ai/fal';

interface TransformationResult {
  success?: boolean;
  error?: string;
}

export async function cancelTransformation(
  transformationId: string
): Promise<TransformationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();

  // Get transformation
  const { data: transformation, error: fetchError } = await supabase
    .from('transformations')
    .select('*')
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !transformation) {
    return { error: 'Transformation not found' };
  }

  if (transformation.status !== 'pending' && transformation.status !== 'processing') {
    return { error: 'Cannot cancel completed transformation' };
  }

  // Cancel with fal.ai if processing
  if (transformation.fal_request_id && transformation.status === 'processing') {
    try {
      await cancelFalRequest(transformation.fal_request_id);
    } catch (err) {
      console.error('Failed to cancel fal request:', err);
    }
  }

  // Update status
  const { error: updateError } = await supabase
    .from('transformations')
    .update({ status: 'cancelled' })
    .eq('id', transformationId);

  if (updateError) {
    return { error: 'Failed to cancel transformation' };
  }

  revalidatePath(`/projects/${transformation.project_id}`);

  return { success: true };
}

export async function deleteTransformation(
  transformationId: string
): Promise<TransformationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();
  const adminClient = createAdminClient();

  // Get transformation
  const { data: transformation, error: fetchError } = await supabase
    .from('transformations')
    .select('*')
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !transformation) {
    return { error: 'Transformation not found' };
  }

  // Delete output image from storage if exists
  if (transformation.output_image_path) {
    await adminClient.storage
      .from('transformations')
      .remove([transformation.output_image_path]);
  }

  // Delete transformation record
  const { error: deleteError } = await supabase
    .from('transformations')
    .delete()
    .eq('id', transformationId);

  if (deleteError) {
    return { error: 'Failed to delete transformation' };
  }

  revalidatePath(`/projects/${transformation.project_id}`);

  return { success: true };
}

export async function retryTransformation(
  transformationId: string
): Promise<TransformationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();

  // Get original transformation
  const { data: original, error: fetchError } = await supabase
    .from('transformations')
    .select('*')
    .eq('id', transformationId)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !original) {
    return { error: 'Transformation not found' };
  }

  if (original.status !== 'failed') {
    return { error: 'Can only retry failed transformations' };
  }

  // Reset the transformation
  const { error: updateError } = await supabase
    .from('transformations')
    .update({
      status: 'pending',
      error_message: null,
      fal_request_id: null,
      output_image_url: null,
      processing_started_at: null,
      processing_completed_at: null,
    })
    .eq('id', transformationId);

  if (updateError) {
    return { error: 'Failed to reset transformation' };
  }

  // Note: The actual retry would need to call the transformation API again
  // This just resets the status - client should trigger new API call

  revalidatePath(`/projects/${original.project_id}`);

  return { success: true };
}

export async function getTransformationHistory(projectId: string) {
  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = await createServerClient();

  const { data: transformations } = await supabase
    .from('transformations')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return transformations || [];
}
