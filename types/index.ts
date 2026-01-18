import type { Database } from './database';

// =============================================================================
// DATABASE ROW TYPES
// =============================================================================

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'];
export type Transformation = Database['public']['Tables']['transformations']['Row'];
export type StylePreset = Database['public']['Tables']['style_presets']['Row'];
export type Material = Database['public']['Tables']['materials']['Row'];
export type RegionalPricing = Database['public']['Tables']['regional_pricing']['Row'];
export type CostEstimate = Database['public']['Tables']['cost_estimates']['Row'];
export type TransformationCache = Database['public']['Tables']['transformation_cache']['Row'];
export type Contractor = Database['public']['Tables']['contractors']['Row'];
export type QuoteRequest = Database['public']['Tables']['quote_requests']['Row'];

// =============================================================================
// ENUM TYPES
// =============================================================================

export type SubscriptionTier = 'free' | 'pro' | 'business' | 'enterprise';
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing';
export type ProjectStatus = 'draft' | 'active' | 'archived' | 'completed';
export type TransformationStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type TransformationType = 'exterior_style' | 'interior_style' | 'landscaping' | 'seasonal' | 'renovation' | 'custom';

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// =============================================================================
// USER TYPES
// =============================================================================

export interface User {
  id: string;
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: SubscriptionTier;
}

export interface UserUsage {
  daily: {
    used: number;
    limit: number;
    remaining: number;
    resetsAt: string;
  };
}

// =============================================================================
// TRANSFORMATION TYPES
// =============================================================================

export interface TransformationRequest {
  projectId: string;
  transformationType: TransformationType;
  inputImageUrl: string;
  stylePresetSlug?: string;
  customPrompt?: string;
  strength?: number;
  guidanceScale?: number;
  steps?: number;
}

export interface TransformationResult {
  transformationId: string;
  requestId?: string;
  outputUrl?: string;
  status: TransformationStatus;
  fromCache?: boolean;
  error?: string;
}

// =============================================================================
// COST ESTIMATION TYPES
// =============================================================================

export interface CostRange {
  low: number;
  mid: number;
  high: number;
}

export interface CostEstimateResult {
  estimateType: TransformationType;
  squareFootage: number;
  metroArea?: string;
  state?: string;
  materialCost: CostRange;
  laborCost: CostRange;
  totalCost: CostRange;
  lineItems: CostLineItem[];
}

export interface CostLineItem {
  name: string;
  description?: string;
  quantity: number;
  unitType: string;
  unitCost: CostRange;
  totalCost: CostRange;
}

// =============================================================================
// FAL.AI TYPES
// =============================================================================

export interface FalQueueResult {
  requestId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  outputUrl?: string;
  error?: string;
  processingTime?: number;
  seed?: number;
}

export interface FalWebhookPayload {
  request_id: string;
  status: 'COMPLETED' | 'FAILED';
  payload?: {
    images?: Array<{ url: string }>;
    timings?: { inference?: number };
    seed?: number;
  };
  error?: string;
}

// =============================================================================
// RE-EXPORTS
// =============================================================================

export type { Database };
