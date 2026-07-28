import { getSessionRole } from '../../lib/auth';
import { supabaseAdmin, SITE_KEY } from '../../lib/supabase';

export default async function handler(req, res) {
  const role = getSessionRole(req);
  if (!role) return res.status(401).json({ error: 'Not authorized' });

  const { data, error } = await supabaseAdmin
    .from('content')
    .select('html')
    .eq('site_key', SITE_KEY)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });

  const html = data?.html || '<p class="placard">Prologue</p><p>Your opening paragraph goes here…</p>';
  return res.status(200).json({ html });
}
