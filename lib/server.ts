import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';

export function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan las variables de Supabase.');
  return createClient(url, key, { auth: { persistSession: false } });
}
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('SESSION_SECRET debe tener al menos 32 caracteres.');
  return new TextEncoder().encode(value);
}
export async function makeSession(user: { id: string; username: string; avatar: string | null }) {
  const token = await new SignJWT({ username: user.username, avatar: user.avatar })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(user.id)
    .setIssuedAt().setExpirationTime('7d').sign(secret());
  const jar = await cookies();
  jar.set('la_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60*60*24*7 });
}
export async function getSession() {
  const jar = await cookies();
  const token = jar.get('la_session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { id: payload.sub, username: String(payload.username || 'Discord user'), avatar: payload.avatar ? String(payload.avatar) : null };
  } catch { return null; }
}
export function isAdmin(id: string) {
  return (process.env.ADMIN_DISCORD_IDS || '').split(',').map(x => x.trim()).filter(Boolean).includes(id);
}
