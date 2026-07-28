import { createClient } from '@supabase/supabase-js';

// Service-role key only — never expose this to the browser. All reads/writes
// go through our own API routes, which enforce the passphrase gate
// themselves, so we deliberately bypass Supabase's row-level security here
// rather than trying to model this as Supabase Auth users.
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

// Each deployment (roadmap.lucabombassei.art vs .org) sets its own SITE_KEY
// env var, so both sites can share one Supabase project without colliding.
export const SITE_KEY = process.env.SITE_KEY || 'default';
