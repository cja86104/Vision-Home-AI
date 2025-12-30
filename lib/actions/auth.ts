'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createServerClient, getCurrentUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { loginSchema, signupSchema, forgotPasswordSchema, passwordSchema } from '@/lib/utils/validators';

interface AuthResult {
  success?: boolean;
  error?: string;
  data?: unknown;
}

// =============================================================================
// LOGIN
// =============================================================================

export async function login(input: { email: string; password: string }): Promise<AuthResult> {
  const validation = loginSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const supabase = await createServerClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    if (error.message.includes('Invalid login credentials')) {
      return { error: 'Invalid email or password' };
    }
    if (error.message.includes('Email not confirmed')) {
      return { error: 'Please verify your email before signing in' };
    }
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  return { success: true };
}

// =============================================================================
// SIGNUP
// =============================================================================

export async function signup(input: {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
}): Promise<AuthResult> {
  const validation = signupSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const supabase = await createServerClient();

  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.fullName,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    if (error.message.includes('already registered')) {
      return { error: 'An account with this email already exists' };
    }
    return { error: error.message };
  }

  return { success: true };
}

// =============================================================================
// FORGOT PASSWORD
// =============================================================================

export async function forgotPassword(input: { email: string }): Promise<AuthResult> {
  const validation = forgotPasswordSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const supabase = await createServerClient();

  const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/reset-password`,
  });

  if (error) {
    console.error('Password reset error:', error);
  }

  // Always return success to prevent email enumeration
  return { success: true };
}

// =============================================================================
// RESET PASSWORD
// =============================================================================

export async function resetPassword(input: { password: string }): Promise<AuthResult> {
  const validation = passwordSchema.safeParse(input.password);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const supabase = await createServerClient();

  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

// =============================================================================
// LOGOUT
// =============================================================================

export async function logout(): Promise<void> {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

// =============================================================================
// UPDATE USER
// =============================================================================

export async function updateUser(input: {
  fullName?: string;
  avatarUrl?: string;
}): Promise<AuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const supabase = await createServerClient();

  // Update auth metadata
  const { error: authError } = await supabase.auth.updateUser({
    data: {
      full_name: input.fullName,
      avatar_url: input.avatarUrl,
    },
  });

  if (authError) {
    return { error: authError.message };
  }

  // Update profile table
  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName,
      avatar_url: input.avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (profileError) {
    return { error: profileError.message };
  }

  revalidatePath('/settings');
  return { success: true };
}

// =============================================================================
// DELETE ACCOUNT
// =============================================================================

export async function deleteAccount(): Promise<AuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated' };
  }

  const adminClient = createAdminClient();

  // Delete user (cascades to profile and other data via FK)
  const { error } = await adminClient.auth.admin.deleteUser(user.id);

  if (error) {
    return { error: error.message };
  }

  redirect('/');
}

// =============================================================================
// OAUTH - GOOGLE
// =============================================================================

export async function signInWithGoogle(): Promise<AuthResult> {
  const supabase = await createServerClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }

  return { success: true };
}

// =============================================================================
// RESEND VERIFICATION
// =============================================================================

export async function resendVerificationEmail(email: string): Promise<AuthResult> {
  const supabase = await createServerClient();

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
