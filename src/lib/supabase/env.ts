/**
 * Public Supabase settings. Both values are safe to ship to the browser:
 * access is controlled by Row Level Security, not by hiding the key.
 * (Supabase's newer "publishable" key works here too.)
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
