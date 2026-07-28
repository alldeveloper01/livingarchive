import formidable from 'formidable';
import fs from 'fs';
import { getSessionRole } from '../../../lib/auth';
import { supabaseAdmin, SITE_KEY } from '../../../lib/supabase';

// Next.js's default body parser can't handle multipart/form-data —
// formidable needs the raw stream instead.
export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const role = getSessionRole(req);
  if (role !== 'admin') return res.status(403).json({ error: 'Admin only' });

  const form = formidable({ maxFileSize: 20 * 1024 * 1024 });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(400).json({ error: 'Upload failed to parse' });

    const file = files.image?.[0] || files.image;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const fileBuffer = fs.readFileSync(file.filepath);
    const ext = (file.originalFilename?.split('.').pop() || 'jpg').toLowerCase();
    const path = `${SITE_KEY}/${Date.now()}-${Math.round(Math.random() * 1e6)}.${ext}`;

    const { error: uploadError } = await supabaseAdmin
      .storage
      .from('uploads')
      .upload(path, fileBuffer, { contentType: file.mimetype || 'application/octet-stream' });

    if (uploadError) return res.status(500).json({ error: uploadError.message });

    const { data: publicUrlData } = supabaseAdmin.storage.from('uploads').getPublicUrl(path);
    return res.status(200).json({ url: publicUrlData.publicUrl });
  });
}
