import type { TransformationType, FalQueueResult, FalWebhookPayload } from '@/types';

// =============================================================================
// CONFIGURATION
// =============================================================================

const FAL_API_URL = 'https://queue.fal.run';
const FAL_API_KEY = process.env.FAL_API_KEY;

// Model IDs
const MODELS = {
  schnell: 'fal-ai/flux/schnell',
  dev: 'fal-ai/flux/dev',
  pro: 'fal-ai/flux-pro',
  imgToImg: 'fal-ai/flux/dev/image-to-image',
} as const;

// =============================================================================
// TYPES
// =============================================================================

interface TransformationOptions {
  imageUrl: string;
  prompt: string;
  negativePrompt?: string;
  strength?: number;
  guidanceScale?: number;
  numInferenceSteps?: number;
  width?: number;
  height?: number;
  seed?: number;
}

interface TransformationConfig {
  tier: 'free' | 'pro' | 'business';
  mode: 'preview' | 'standard' | 'hd';
  webhookUrl?: string;
}

// =============================================================================
// HELPERS
// =============================================================================

function getModelForTier(tier: 'free' | 'pro' | 'business'): string {
  switch (tier) {
    case 'free':
      return MODELS.schnell;
    case 'pro':
      return MODELS.dev;
    case 'business':
      return MODELS.pro;
    default:
      return MODELS.schnell;
  }
}

export function getResolutionForMode(mode: 'preview' | 'standard' | 'hd'): { width: number; height: number } {
  switch (mode) {
    case 'preview':
      return { width: 512, height: 512 };
    case 'standard':
      return { width: 1024, height: 1024 };
    case 'hd':
      return { width: 1536, height: 1536 };
    default:
      return { width: 1024, height: 1024 };
  }
}

export function estimateCost(tier: 'free' | 'pro' | 'business', mode: 'preview' | 'standard' | 'hd'): number {
  const baseCosts = {
    free: 0.003,
    pro: 0.025,
    business: 0.04,
  };

  const multipliers = {
    preview: 0.25,
    standard: 1,
    hd: 2.25,
  };

  return baseCosts[tier] * multipliers[mode];
}

// =============================================================================
// PROMPT BUILDING
// =============================================================================

const TRANSFORMATION_PROMPTS: Record<TransformationType, { base: string; negative: string }> = {
  siding: {
    base: 'professional architectural photo of house exterior with new siding, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  roofing: {
    base: 'professional architectural photo of house with new roof, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  windows: {
    base: 'professional architectural photo of house with new modern windows, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  doors: {
    base: 'professional architectural photo of house with new front door and entryway, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  paint: {
    base: 'professional architectural photo of house with fresh exterior paint, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  trim: {
    base: 'professional architectural photo of house with new trim and accents, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  deck: {
    base: 'professional architectural photo of house with new deck, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  patio: {
    base: 'professional architectural photo of house with new patio, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  pergola: {
    base: 'professional architectural photo of house with new pergola structure, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  pool: {
    base: 'professional architectural photo of house with new swimming pool, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  outdoor_kitchen: {
    base: 'professional architectural photo of house with new outdoor kitchen, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  landscaping: {
    base: 'professional architectural photo of house with beautiful landscaping, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  lighting: {
    base: 'professional architectural photo of house with new exterior lighting, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  fence: {
    base: 'professional architectural photo of house with new fence, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  driveway: {
    base: 'professional architectural photo of house with new driveway, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
  full_exterior: {
    base: 'professional architectural photo of completely renovated house exterior, photorealistic, high quality',
    negative: 'blurry, distorted, low quality, watermark, text',
  },
};

export function buildTransformationPrompt(
  type: TransformationType,
  options: { style?: string; color?: string; material?: string }
): { prompt: string; negativePrompt: string } {
  const base = TRANSFORMATION_PROMPTS[type] || TRANSFORMATION_PROMPTS.full_exterior;
  
  let prompt = base.base;
  if (options.style) prompt += `, ${options.style} style`;
  if (options.color) prompt += `, ${options.color} color`;
  if (options.material) prompt += `, ${options.material} material`;

  return {
    prompt,
    negativePrompt: base.negative,
  };
}

// =============================================================================
// API FUNCTIONS
// =============================================================================

async function falRequest(endpoint: string, body: object): Promise<Response> {
  if (!FAL_API_KEY) {
    throw new Error('FAL_API_KEY is not configured');
  }

  return fetch(`${FAL_API_URL}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': `Key ${FAL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export async function createTransformation(
  options: TransformationOptions,
  config: TransformationConfig
): Promise<FalQueueResult> {
  const model = config.tier === 'free' ? MODELS.schnell : MODELS.imgToImg;

  const payload = {
    image_url: options.imageUrl,
    prompt: options.prompt,
    negative_prompt: options.negativePrompt || '',
    strength: options.strength || 0.75,
    guidance_scale: options.guidanceScale || 7.5,
    num_inference_steps: options.numInferenceSteps || 28,
    image_size: {
      width: options.width || 1024,
      height: options.height || 1024,
    },
    seed: options.seed,
    enable_safety_checker: true,
    sync_mode: false,
    ...(config.webhookUrl && { webhook_url: config.webhookUrl }),
  };

  try {
    const response = await falRequest(model, payload);
    const data = await response.json();

    if (!response.ok) {
      return {
        requestId: '',
        status: 'failed',
        error: data.detail || 'Failed to start transformation',
      };
    }

    return {
      requestId: data.request_id,
      status: 'pending',
    };
  } catch (error) {
    return {
      requestId: '',
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function getTransformationStatus(requestId: string): Promise<FalQueueResult> {
  if (!FAL_API_KEY) {
    throw new Error('FAL_API_KEY is not configured');
  }

  try {
    const response = await fetch(`${FAL_API_URL}/requests/${requestId}/status`, {
      headers: {
        'Authorization': `Key ${FAL_API_KEY}`,
      },
    });

    const data = await response.json();

    if (data.status === 'COMPLETED') {
      // Fetch the result
      const resultResponse = await fetch(`${FAL_API_URL}/requests/${requestId}`, {
        headers: {
          'Authorization': `Key ${FAL_API_KEY}`,
        },
      });
      const result = await resultResponse.json();

      return {
        requestId,
        status: 'completed',
        outputUrl: result.images?.[0]?.url,
        processingTime: result.timings?.inference,
        seed: result.seed,
      };
    }

    if (data.status === 'FAILED') {
      return {
        requestId,
        status: 'failed',
        error: data.error || 'Transformation failed',
      };
    }

    return {
      requestId,
      status: data.status === 'IN_PROGRESS' ? 'processing' : 'pending',
    };
  } catch (error) {
    return {
      requestId,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function cancelTransformation(requestId: string): Promise<boolean> {
  if (!FAL_API_KEY) return false;

  try {
    const response = await fetch(`${FAL_API_URL}/requests/${requestId}/cancel`, {
      method: 'PUT',
      headers: {
        'Authorization': `Key ${FAL_API_KEY}`,
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function parseWebhookPayload(body: unknown): FalWebhookPayload | null {
  if (!body || typeof body !== 'object') return null;
  
  const payload = body as FalWebhookPayload;
  if (!payload.request_id || !payload.status) return null;
  
  return payload;
}
