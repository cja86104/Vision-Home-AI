import { z } from 'zod';

// =============================================================================
// AUTH SCHEMAS
// =============================================================================

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Please enter a valid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    fullName: z.string().min(1, 'Full name is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// =============================================================================
// PROJECT SCHEMAS
// =============================================================================

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  address: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(50).optional(),
  zipCode: z.string().max(20).optional(),
  originalImageUrl: z.string().url('Invalid image URL'),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.enum(['draft', 'active', 'archived']).optional(),
});

// =============================================================================
// TRANSFORMATION SCHEMAS
// =============================================================================

export const transformationTypeSchema = z.enum([
  'siding',
  'roofing',
  'windows',
  'doors',
  'paint',
  'trim',
  'deck',
  'patio',
  'pergola',
  'pool',
  'outdoor_kitchen',
  'landscaping',
  'lighting',
  'fence',
  'driveway',
  'full_exterior',
]);

export const createTransformationSchema = z.object({
  projectId: z.string().uuid(),
  transformationType: transformationTypeSchema,
  inputImageUrl: z.string().url(),
  stylePresetSlug: z.string().optional(),
  customPrompt: z.string().max(500).optional(),
  strength: z.number().min(0).max(1).default(0.75),
  guidanceScale: z.number().min(1).max(20).default(7.5),
  steps: z.number().min(10).max(50).optional(),
});

// =============================================================================
// COST ESTIMATE SCHEMAS
// =============================================================================

export const costEstimateSchema = z.object({
  projectId: z.string().uuid().optional(),
  transformationId: z.string().uuid().optional(),
  estimateType: transformationTypeSchema,
  squareFootage: z.number().positive(),
  metroArea: z.string().optional(),
  state: z.string().optional(),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type TransformationType = z.infer<typeof transformationTypeSchema>;
export type CreateTransformationInput = z.infer<typeof createTransformationSchema>;
export type CostEstimateInput = z.infer<typeof costEstimateSchema>;
