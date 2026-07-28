import { getSessionRole } from '../../../lib/auth';
import { supabaseAdmin, SITE_KEY } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const role = getSessionRole(req);
  if (role !== 'admin') return res.status(403).json({ error: 'Admin only' });

  const { html } = req.body || {};
  if (typeof html !== 'string') return res.status(400).json({ error: 'Missing html' });

  const { error } = await supabaseAdmin
    .from('content')
    .upsert({ site_key: SITE_KEY, html, updated_at: new Date().toISOString() }, { onConflict: 'site_key' });

  if (error) return res.status(500).json({ error: error.message });
  return res.status(200).json({ ok: true });
}
