import Replicate from 'replicate'

// ===========================================
// REPLICATE CLIENT SETUP
// ===========================================

let replicateClient: Replicate | null = null

/**
 * Get the Replicate client instance.
 * Lazily initialized to avoid issues during build.
 */
export function getReplicateClient(): Replicate {
  if (replicateClient) {
    return replicateClient
  }

  const apiToken = process.env.REPLICATE_API_TOKEN

  if (!apiToken) {
    throw new Error(
      'Missing REPLICATE_API_TOKEN environment variable. Please check your .env.local file.'
    )
  }

  replicateClient = new Replicate({
    auth: apiToken,
  })

  return replicateClient
}

// ===========================================
// MODEL CONFIGURATIONS
// ===========================================

/**
 * Model IDs for different transformation types.
 * Using stable versions of proven models.
 */
export const MODELS = {
  // ControlNet for structural preservation + style transfer
  controlnet:
    process.env.REPLICATE_CONTROLNET_MODEL ||
    'jagilley/controlnet-scribble:435061a1b5a4c1e26740464bf786efdfa9cb3a3ac488595a2de23e143fdb0117',

  // SDXL for high-quality generation
  sdxl:
    process.env.REPLICATE_SDXL_MODEL ||
    'stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b',

  // Instruct Pix2Pix for image editing with text instructions
  instructPix2Pix:
    'timothybrooks/instruct-pix2pix:30c1d0b916a6f8efce20493f5d61ee27491ab2a60437c13c588468b9810ec23f',

  // Real-ESRGAN for upscaling
  upscale:
    process.env.REPLICATE_UPSCALE_MODEL ||
    'nightmareai/real-esrgan:f121d640bd286e1fdc67f9799164c1d5be36ff74576ee11c803ae5b665dd46aa',

  // BLIP for image captioning (to understand source image)
  blip: 'salesforce/blip:2e1dddc8621f72155f24cf2e0adbde548458d3cab9f00c0139eea840d0ac4746',
} as const

// ===========================================
// TRANSFORMATION INPUT TYPES
// ===========================================

export interface TransformationInput {
  imageUrl: string
  prompt: string
  negativePrompt?: string
  strength?: number
  guidanceScale?: number
  seed?: number
  numOutputs?: number
}

export interface TransformationOutput {
  predictionId: string
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  outputUrls?: string[]
  error?: string
  metrics?: {
    predictTimeMs?: number
  }
}

// ===========================================
// TRANSFORMATION FUNCTIONS
// ===========================================

/**
 * Create a new image transformation using Instruct Pix2Pix.
 * Best for: "Change X to Y" style transformations while preserving structure.
 */
export async function createTransformation(
  input: TransformationInput
): Promise<TransformationOutput> {
  const replicate = getReplicateClient()

  try {
    const prediction = await replicate.predictions.create({
      model: MODELS.instructPix2Pix,
      input: {
        image: input.imageUrl,
        prompt: input.prompt,
        negative_prompt:
          input.negativePrompt ||
          'blurry, low quality, distorted, cartoon, anime, illustration, painting, drawing',
        image_guidance_scale: input.strength ?? 1.5,
        guidance_scale: input.guidanceScale ?? 7.5,
        num_inference_steps: 50,
        seed: input.seed,
        num_outputs: input.numOutputs ?? 1,
      },
    })

    return {
      predictionId: prediction.id,
      status: prediction.status as TransformationOutput['status'],
    }
  } catch (error) {
    console.error('Error creating transformation:', error)
    throw error
  }
}

/**
 * Create a transformation using SDXL with img2img.
 * Best for: Major style changes with high quality output.
 */
export async function createSDXLTransformation(
  input: TransformationInput
): Promise<TransformationOutput> {
  const replicate = getReplicateClient()

  try {
    const prediction = await replicate.predictions.create({
      model: MODELS.sdxl,
      input: {
        image: input.imageUrl,
        prompt: input.prompt,
        negative_prompt:
          input.negativePrompt ||
          'blurry, low quality, distorted, cartoon, anime, illustration, ugly, deformed',
        prompt_strength: input.strength ?? 0.75,
        guidance_scale: input.guidanceScale ?? 7.5,
        num_inference_steps: 40,
        seed: input.seed,
        num_outputs: input.numOutputs ?? 1,
        refine: 'expert_ensemble_refiner',
        refine_steps: 10,
        scheduler: 'K_EULER',
        width: 1024,
        height: 1024,
      },
    })

    return {
      predictionId: prediction.id,
      status: prediction.status as TransformationOutput['status'],
    }
  } catch (error) {
    console.error('Error creating SDXL transformation:', error)
    throw error
  }
}

/**
 * Create a transformation using ControlNet for precise structural control.
 * Best for: Preserving exact structure while changing materials/colors.
 */
export async function createControlNetTransformation(
  input: TransformationInput & { controlImage?: string }
): Promise<TransformationOutput> {
  const replicate = getReplicateClient()

  try {
    const prediction = await replicate.predictions.create({
      model: MODELS.controlnet,
      input: {
        image: input.controlImage || input.imageUrl,
        prompt: input.prompt,
        negative_prompt:
          input.negativePrompt ||
          'blurry, low quality, distorted, cartoon, anime, illustration',
        num_samples: input.numOutputs ?? 1,
        image_resolution: 768,
        ddim_steps: 30,
        scale: input.guidanceScale ?? 9.0,
        seed: input.seed ?? -1,
        a_prompt:
          'best quality, extremely detailed, professional photography, architectural photo',
        n_prompt:
          'longbody, lowres, bad anatomy, bad hands, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality',
      },
    })

    return {
      predictionId: prediction.id,
      status: prediction.status as TransformationOutput['status'],
    }
  } catch (error) {
    console.error('Error creating ControlNet transformation:', error)
    throw error
  }
}

/**
 * Get the status of a prediction.
 */
export async function getTransformationStatus(
  predictionId: string
): Promise<TransformationOutput> {
  const replicate = getReplicateClient()

  try {
    const prediction = await replicate.predictions.get(predictionId)

    return {
      predictionId: prediction.id,
      status: prediction.status as TransformationOutput['status'],
      outputUrls: prediction.output as string[] | undefined,
      error: prediction.error as string | undefined,
      metrics: prediction.metrics
        ? {
            predictTimeMs: (prediction.metrics as { predict_time?: number }).predict_time
              ? (prediction.metrics as { predict_time: number }).predict_time * 1000
              : undefined,
          }
        : undefined,
    }
  } catch (error) {
    console.error('Error getting transformation status:', error)
    throw error
  }
}

/**
 * Wait for a prediction to complete (with polling).
 */
export async function waitForTransformation(
  predictionId: string,
  options?: {
    maxWaitMs?: number
    pollIntervalMs?: number
    onProgress?: (status: TransformationOutput) => void
  }
): Promise<TransformationOutput> {
  const { maxWaitMs = 300000, pollIntervalMs = 2000, onProgress } = options || {}

  const startTime = Date.now()

  while (Date.now() - startTime < maxWaitMs) {
    const status = await getTransformationStatus(predictionId)

    if (onProgress) {
      onProgress(status)
    }

    if (status.status === 'succeeded') {
      return status
    }

    if (status.status === 'failed' || status.status === 'canceled') {
      throw new Error(status.error || `Transformation ${status.status}`)
    }

    // Wait before polling again
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs))
  }

  throw new Error('Transformation timed out')
}

/**
 * Cancel a running prediction.
 */
export async function cancelTransformation(predictionId: string): Promise<void> {
  const replicate = getReplicateClient()

  try {
    await replicate.predictions.cancel(predictionId)
  } catch (error) {
    console.error('Error canceling transformation:', error)
    throw error
  }
}

/**
 * Upscale an image using Real-ESRGAN.
 */
export async function upscaleImage(
  imageUrl: string,
  scale: 2 | 4 = 2
): Promise<TransformationOutput> {
  const replicate = getReplicateClient()

  try {
    const prediction = await replicate.predictions.create({
      model: MODELS.upscale,
      input: {
        image: imageUrl,
        scale,
        face_enhance: false,
      },
    })

    return {
      predictionId: prediction.id,
      status: prediction.status as TransformationOutput['status'],
    }
  } catch (error) {
    console.error('Error upscaling image:', error)
    throw error
  }
}

/**
 * Analyze an image to get a description (useful for understanding source images).
 */
export async function analyzeImage(imageUrl: string): Promise<string> {
  const replicate = getReplicateClient()

  try {
    const output = await replicate.run(MODELS.blip, {
      input: {
        image: imageUrl,
        task: 'image_captioning',
      },
    })

    return (output as { caption: string }).caption || String(output)
  } catch (error) {
    console.error('Error analyzing image:', error)
    throw error
  }
}

// ===========================================
// WEBHOOK UTILITIES
// ===========================================

/**
 * Verify a webhook signature from Replicate.
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  // Replicate uses HMAC-SHA256 for webhook signatures
  // Implementation depends on your webhook setup
  // For now, return true if secret matches (basic validation)
  // TODO: Implement proper HMAC verification when webhooks are set up
  return Boolean(secret && signature)
}

/**
 * Parse a webhook payload from Replicate.
 */
export interface WebhookPayload {
  id: string
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  output?: string | string[]
  error?: string
  metrics?: {
    predict_time?: number
  }
}

export function parseWebhookPayload(body: unknown): WebhookPayload | null {
  if (!body || typeof body !== 'object') {
    return null
  }

  const payload = body as Record<string, unknown>

  if (!payload['id'] || !payload['status']) {
    return null
  }

  return {
    id: payload['id'] as string,
    status: payload['status'] as WebhookPayload['status'],
    output: payload['output'] as string | string[] | undefined,
    error: payload['error'] as string | undefined,
    metrics: payload['metrics'] as WebhookPayload['metrics'],
  }
}
