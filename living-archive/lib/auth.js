import jwt from 'jsonwebtoken';
import cookie from 'cookie';

const COOKIE_NAME = 'session';
const MAX_AGE = 12 * 60 * 60; // 12 hours, in seconds

export function signToken(role) {
  return jwt.sign({ role }, process.env.JWT_SECRET, { expiresIn: MAX_AGE });
}

export function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', cookie.serialize(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  }));
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', cookie.serialize(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  }));
}

// requireAdmin = true  -> only an admin session passes
// requireAdmin = false -> any valid session (visitor or admin) passes
export function getSessionRole(req) {
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload.role;
  } catch (e) {
    return null;
  }
}
