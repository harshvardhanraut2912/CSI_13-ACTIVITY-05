import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = process.env.SUPABASE_BUCKET || 'product-images';

let client: SupabaseClient | null = null;

// Fallback WebSocket constructor stub for Node < 22 (server API routes only use REST/Storage, not Realtime).
class NoopWebSocket {
  constructor() {
    throw new Error('Realtime WebSocket is disabled on this server runtime.');
  }
}

/** Server-side Supabase client (service role). NEVER import this in client components. */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }
  const realtimeOption =
    typeof WebSocket === 'undefined'
      ? {
          realtime: {
            transport: NoopWebSocket as unknown as NonNullable<
              NonNullable<Parameters<typeof createClient>[2]>['realtime']
            >['transport'],
          },
        }
      : {};

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...realtimeOption,
  });
  return client;
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID_RE.test(v);
