import { signToken, setSessionCookie } from '../../lib/auth';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { passphrase } = req.body || {};
  if (passphrase === process.env.VISITOR_PASSPHRASE) {
    setSessionCookie(res, signToken('visitor'));
    return res.status(200).json({ ok: true });
  }
  return res.status(401).json({ ok: false });
}
