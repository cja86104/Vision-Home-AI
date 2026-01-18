import * as fal from '@fal-ai/serverless-client';

// =============================================================================
// FAL.AI CONFIGURATION - LAZY INITIALIZATION
// =============================================================================

let isConfigured = false;

function ensureConfigured() {
  if (!isConfigured) {
    const key = process.env.FAL_KEY;
    
    if (!key) {
      throw new Error('FAL_KEY environment variable is not set. Please add it to your .env.local file.');
    }
    
    console.log('Configuring FAL.ai with key:', key.substring(0, 10) + '...');
    
    fal.config({
      credentials: key,
    });
    
    isConfigured = true;
  }
}

// =============================================================================
// TYPES
// =============================================================================

export interface TransformationInput {
  imageUrl: string;
  prompt: string;
  strength?: number;
  negativePrompt?: string;
}

export interface TransformationResult {
  imageUrl: string;
  seed?: number;
}

// =============================================================================
// IMAGE-TO-IMAGE TRANSFORMATION (PRESERVES ORIGINAL)
// This is the CORRECT endpoint for modifying existing images
// =============================================================================

export async function transformImage(input: TransformationInput): Promise<TransformationResult> {
  ensureConfigured();
  
  const { imageUrl, prompt, strength = 0.65, negativePrompt: _negativePrompt } = input;

  console.log('Starting img2img transformation:', {
    imageUrl: imageUrl.substring(0, 50) + '...',
    prompt: prompt.substring(0, 100) + '...',
    strength,
  });

  try {
    // IMPORTANT: Using the IMAGE-TO-IMAGE endpoint, not text-to-image!
    // This preserves the original image structure
    const result = await fal.subscribe('fal-ai/flux/dev/image-to-image', {
      input: {
        image_url: imageUrl,
        prompt: `${prompt}. Keep the original house structure, architecture, and background. Only modify the specified elements. Photorealistic result.`,
        strength: strength, // Lower = more original preserved (0.3-0.7 recommended)
        num_inference_steps: 28,
        guidance_scale: 3.5,
        num_images: 1,
        enable_safety_checker: true,
        sync_mode: true,
        output_format: 'jpeg',
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('FAL img2img processing:', update.logs?.map(l => l.message).join('\n'));
        }
      },
    });

    const output = result as { images: { url: string }[]; seed?: number };

    if (!output.images || output.images.length === 0) {
      throw new Error('No image generated');
    }

    console.log('Transformation complete, output URL:', output.images[0].url.substring(0, 50) + '...');

    return {
      imageUrl: output.images[0].url,
      seed: output.seed,
    };
  } catch (error) {
    console.error('FAL img2img transformation error:', error);
    throw error;
  }
}

// =============================================================================
// SDXL IMAGE-TO-IMAGE (ALTERNATIVE - FASTER BUT LESS QUALITY)
// =============================================================================

export async function transformWithSDXL(input: TransformationInput): Promise<TransformationResult> {
  ensureConfigured();
  
  const { imageUrl, prompt, strength = 0.6, negativePrompt } = input;

  try {
    // SDXL img2img - faster but may be less accurate
    const result = await fal.subscribe('fal-ai/fast-sdxl/image-to-image', {
      input: {
        image_url: imageUrl,
        prompt: `${prompt}. Maintain the original building structure and surroundings. Photorealistic architectural visualization.`,
        negative_prompt: negativePrompt || 'blurry, low quality, distorted, deformed, different house, different angle, different perspective, cartoon, anime, painting, sketch',
        strength: strength,
        num_inference_steps: 35,
        guidance_scale: 7.5,
        num_images: 1,
        enable_safety_checker: true,
        sync_mode: true,
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('FAL SDXL img2img processing:', update.logs?.map(l => l.message).join('\n'));
        }
      },
    });

    const output = result as { images: { url: string }[]; seed?: number };

    if (!output.images || output.images.length === 0) {
      throw new Error('No image generated');
    }

    return {
      imageUrl: output.images[0].url,
      seed: output.seed,
    };
  } catch (error) {
    console.error('FAL SDXL img2img error:', error);
    throw error;
  }
}

// =============================================================================
// CONTROLNET TRANSFORMATION (BEST STRUCTURE PRESERVATION)
// Uses depth/canny edge detection to preserve exact structure
// =============================================================================

export async function transformWithControlNet(input: TransformationInput): Promise<TransformationResult> {
  ensureConfigured();
  
  const { imageUrl, prompt, strength = 0.55, negativePrompt } = input;

  try {
    // ControlNet preserves structure better than standard img2img
    const result = await fal.subscribe('fal-ai/stable-diffusion-v15/controlnet', {
      input: {
        image_url: imageUrl,
        prompt: `${prompt}. Keep exact same house, same angle, same perspective. Only add or change the specified elements. Professional real estate photography.`,
        negative_prompt: negativePrompt || 'different house, different building, different angle, wrong perspective, blurry, low quality, distorted, cartoon, anime',
        controlnet_conditioning_scale: 0.8, // Higher = more structure preservation
        strength: strength,
        num_inference_steps: 40,
        guidance_scale: 7.5,
        num_images: 1,
        enable_safety_checker: true,
        sync_mode: true,
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('FAL ControlNet processing:', update.logs?.map(l => l.message).join('\n'));
        }
      },
    });

    const output = result as { images: { url: string }[]; seed?: number };

    if (!output.images || output.images.length === 0) {
      throw new Error('No image generated');
    }

    return {
      imageUrl: output.images[0].url,
      seed: output.seed,
    };
  } catch (error) {
    console.error('FAL ControlNet error:', error);
    throw error;
  }
}

// =============================================================================
// FLUX PRO IMAGE-TO-IMAGE (HIGHEST QUALITY)
// =============================================================================

export async function transformWithFlux(input: TransformationInput): Promise<TransformationResult> {
  ensureConfigured();
  
  const { imageUrl, prompt, strength = 0.6 } = input;

  try {
    const result = await fal.subscribe('fal-ai/flux-pro/v1.1/redux', {
      input: {
        image_url: imageUrl,
        prompt: `${prompt}. Preserve the original house exactly. Same building, same yard, same trees. Only modify what is specified. Ultra realistic.`,
        strength: strength,
        num_inference_steps: 28,
        guidance_scale: 3.5,
        num_images: 1,
        enable_safety_checker: true,
        sync_mode: true,
        output_format: 'jpeg',
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === 'IN_PROGRESS') {
          console.log('FAL Flux Pro processing:', update.logs?.map(l => l.message).join('\n'));
        }
      },
    });

    const output = result as { images: { url: string }[]; seed?: number };

    if (!output.images || output.images.length === 0) {
      throw new Error('No image generated');
    }

    return {
      imageUrl: output.images[0].url,
      seed: output.seed,
    };
  } catch (error) {
    console.error('FAL Flux Pro error:', error);
    throw error;
  }
}

// =============================================================================
// MAIN TRANSFORM FUNCTION - NOW DEFAULTS TO IMG2IMG
// =============================================================================

export type ModelType = 'flux' | 'sdxl' | 'controlnet' | 'flux-pro';

export async function transform(
  input: TransformationInput,
  model: ModelType = 'flux'
): Promise<TransformationResult> {
  // Ensure strength is appropriate for img2img (preserve original)
  const adjustedInput = {
    ...input,
    // Cap strength to preserve original image better
    strength: Math.min(input.strength || 0.65, 0.75),
  };

  console.log(`Using model: ${model}, strength: ${adjustedInput.strength}`);

  switch (model) {
    case 'controlnet':
      return transformWithControlNet(adjustedInput);
    case 'flux-pro':
      return transformWithFlux(adjustedInput);
    case 'sdxl':
      return transformWithSDXL(adjustedInput);
    case 'flux':
    default:
      return transformImage(adjustedInput);
  }
}

// =============================================================================
// CANCEL TRANSFORMATION
// =============================================================================

export async function cancelTransformation(requestId: string): Promise<void> {
  ensureConfigured();
  
  try {
    // FAL.ai doesn't have a direct cancel API, but we can try to cancel the queue
    await fal.queue.cancel('fal-ai/flux/dev/image-to-image', {
      requestId,
    });
  } catch (error) {
    console.error('Failed to cancel FAL request:', error);
    // Don't throw - the transformation might have already completed
  }
}
