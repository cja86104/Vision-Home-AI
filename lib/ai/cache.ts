import { createAdminClient } from '@/lib/supabase/admin';
import type { TransformationType } from '@/types';
import crypto from 'crypto';

// =============================================================================
// TYPES
// =============================================================================

interface CacheKeyParams {
  imageHash: string;
  prompt: string;
  negativePrompt?: string;
  strength: number;
  guidanceScale: number;
  steps: number;
  width: number;
  height: number;
}

interface CacheStoreParams {
  cacheKey: string;
  outputUrl: string;
  originalImageHash: string;
  prompt: string;
  transformationType: TransformationType;
  settings: Record<string, unknown>;
  userId?: string;
}

interface CacheResult {
  hit: boolean;
  outputUrl?: string;
  cacheId?: string;
}

// Cache TTL: 30 days
const CACHE_TTL_DAYS = 30;

// =============================================================================
// HASH GENERATION
// =============================================================================

/**
 * Generate a hash for an image URL (simplified fingerprint)
 */
export function generateImageHash(imageUrl: string): string {
  return crypto.createHash('sha256').update(imageUrl).digest('hex').slice(0, 16);
}

/**
 * Generate a cache key from transformation parameters
 */
export function generateCacheKey(params: CacheKeyParams): string {
  const normalized = {
    img: params.imageHash,
    p: params.prompt.toLowerCase().trim(),
    np: (params.negativePrompt || '').toLowerCase().trim(),
    s: params.strength.toFixed(2),
    g: params.guidanceScale.toFixed(1),
    st: params.steps.toString(),
    w: params.width.toString(),
    h: params.height.toString(),
  };

  const str = JSON.stringify(normalized);
  return crypto.createHash('sha256').update(str).digest('hex');
}

// =============================================================================
// CACHE OPERATIONS
// =============================================================================

/**
 * Check if a transformation result exists in cache
 */
export async function checkCache(cacheKey: string): Promise<CacheResult> {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('transformation_cache')
      .select('id, output_url, expires_at, hit_count')
      .eq('cache_key', cacheKey)
      .single();

    if (error || !data) {
      return { hit: false };
    }

    // Check if expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      // Delete expired entry
      await supabase.from('transformation_cache').delete().eq('id', data.id);
      return { hit: false };
    }

    // Increment hit count (simple increment)
    await supabase
      .from('transformation_cache')
      .update({ hit_count: (data as { hit_count?: number }).hit_count ? (data as { hit_count?: number }).hit_count! + 1 : 1 })
      .eq('id', data.id);

    return {
      hit: true,
      outputUrl: data.output_url,
      cacheId: data.id,
    };
  } catch (error) {
    console.error('Cache check error:', error);
    return { hit: false };
  }
}

/**
 * Store a transformation result in cache
 */
export async function storeInCache(params: CacheStoreParams): Promise<boolean> {
  try {
    const supabase = createAdminClient();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + CACHE_TTL_DAYS);

    const { error } = await supabase.from('transformation_cache').upsert(
      {
        cache_key: params.cacheKey,
        output_url: params.outputUrl,
        original_image_hash: params.originalImageHash,
        prompt: params.prompt,
        transformation_type: params.transformationType,
        settings: params.settings,
        user_id: params.userId,
        expires_at: expiresAt.toISOString(),
        hit_count: 0,
      },
      {
        onConflict: 'cache_key',
      }
    );

    if (error) {
      console.error('Cache store error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Cache store error:', error);
    return false;
  }
}

/**
 * Invalidate cache entries for an image
 */
export async function invalidateImageCache(imageHash: string): Promise<void> {
  try {
    const supabase = createAdminClient();
    await supabase
      .from('transformation_cache')
      .delete()
      .eq('original_image_hash', imageHash);
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats(): Promise<{
  totalEntries: number;
  totalHits: number;
  avgHitsPerEntry: number;
}> {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('transformation_cache')
      .select('hit_count');

    if (error || !data) {
      return { totalEntries: 0, totalHits: 0, avgHitsPerEntry: 0 };
    }

    const totalHits = data.reduce((sum, entry) => sum + entry.hit_count, 0);

    return {
      totalEntries: data.length,
      totalHits,
      avgHitsPerEntry: data.length > 0 ? totalHits / data.length : 0,
    };
  } catch (error) {
    console.error('Cache stats error:', error);
    return { totalEntries: 0, totalHits: 0, avgHitsPerEntry: 0 };
  }
}

/**
 * Clean up expired cache entries
 */
export async function cleanupExpiredCache(): Promise<number> {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('transformation_cache')
      .delete()
      .lt('expires_at', new Date().toISOString())
      .select('id');

    if (error) {
      console.error('Cache cleanup error:', error);
      return 0;
    }

    return data?.length || 0;
  } catch (error) {
    console.error('Cache cleanup error:', error);
    return 0;
  }
}
