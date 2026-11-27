import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../../supabaseConfig';

function isValidHttpUrl(value: string): boolean {
  if (!value || value === 'PASTE-YOUR-PROJECT-URL') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeSupabaseUrl(url: string): string {
  return url.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

const normalizedUrl = normalizeSupabaseUrl(SUPABASE_URL);

export const isSupabaseConfigured =
  isValidHttpUrl(normalizedUrl) &&
  Boolean(SUPABASE_ANON_KEY) &&
  (SUPABASE_ANON_KEY as string) !== 'PASTE-YOUR-ANON-KEY';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(normalizedUrl, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const SUPABASE_CONFIG_ERROR =
  'Supabase is not configured. Open supabaseConfig.ts at the project root and paste your SUPABASE_URL and SUPABASE_ANON_KEY.';
