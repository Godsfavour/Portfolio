import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { validateUploadFile } from './utils';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey.length > 20
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const PUBLIC_MEDIA_BUCKET = 'portfolio-public';
export const PRIVATE_ADMIN_BUCKET = 'portfolio-private';

export async function uploadPortfolioAsset(
  file: File,
  folder: 'profile' | 'projects' | 'gallery' | 'ventures' | 'cv',
  kind: 'image' | 'document' = 'image'
): Promise<{ url: string; path: string }> {
  const check = validateUploadFile(file, kind);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid file.');
  }

  // If Supabase is connected, upload directly to Supabase Storage with RLS policies
  if (supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const safeFileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .upload(safeFileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from(PUBLIC_MEDIA_BUCKET).getPublicUrl(safeFileName);
    return { url: data.publicUrl, path: safeFileName };
  }

  // Local preview mode fallback (converts file to DataURL for browser preview only)
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve({ url: reader.result, path: `local-preview/${folder}/${file.name}` });
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function checkSupabaseHealth(): Promise<{
  ok: boolean;
  latencyMs: number;
  message: string;
}> {
  if (!supabase) {
    return {
      ok: false,
      latencyMs: 0,
      message: 'Supabase environment variables are not configured yet.',
    };
  }
  const started = performance.now();
  try {
    const { data, error } = await supabase.rpc('health_check');
    const latencyMs = Math.round(performance.now() - started);
    if (error) {
      return { ok: false, latencyMs, message: error.message };
    }
    return {
      ok: true,
      latencyMs,
      message: typeof data === 'object' && data && 'status' in data ? String(data.status) : 'ok',
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - started),
      message: err instanceof Error ? err.message : 'Unable to reach Supabase.',
    };
  }
}
