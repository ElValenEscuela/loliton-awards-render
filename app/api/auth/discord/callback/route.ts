import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { makeSession } from '@/lib/server';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const jar = await cookies();
  const expected = jar.get('discord_oauth_state')?.value;
  jar.delete('discord_oauth_state');
  const home = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  if (!code || !state || !expected || state !== expected) {
    return NextResponse.redirect(new URL('/?error=discord_state', home));
  }

  let stage = 'configuration';
  try {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const clientSecret = process.env.DISCORD_CLIENT_SECRET;
    const redirectUri = process.env.DISCORD_REDIRECT_URI;
    const guildId = process.env.DISCORD_GUILD_ID;

    if (!clientId || !clientSecret || !redirectUri || !guildId) {
      throw new Error('missing_oauth_configuration');
    }

    stage = 'token';
    const form = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
    });
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      cache: 'no-store',
    });
    if (!tokenRes.ok) {
      console.error('[discord oauth] token exchange failed:', tokenRes.status, await tokenRes.text());
      throw new Error('token_exchange_failed');
    }
    const token = await tokenRes.json() as { access_token?: string };
    if (!token.access_token) throw new Error('missing_access_token');

    const headers = { Authorization: `Bearer ${token.access_token}` };
    stage = 'profile';
    const uRes = await fetch('https://discord.com/api/users/@me', { headers, cache: 'no-store' });
    if (!uRes.ok) {
      console.error('[discord oauth] profile request failed:', uRes.status);
      throw new Error('profile_request_failed');
    }
    const user = await uRes.json() as { id: string; username: string; avatar: string | null };

    stage = 'guild';
    const gRes = await fetch('https://discord.com/api/users/@me/guilds', { headers, cache: 'no-store' });
    if (!gRes.ok) {
      console.error('[discord oauth] guild request failed:', gRes.status);
      throw new Error('guild_request_failed');
    }
    const guilds = await gRes.json() as { id: string }[];
    if (!guilds.some(g => g.id === guildId)) {
      return NextResponse.redirect(new URL('/?error=not_member', home));
    }

    stage = 'session';
    await makeSession({ id: user.id, username: user.username, avatar: user.avatar });
    return NextResponse.redirect(new URL('/', home));
  } catch (error) {
    console.error('[discord oauth] callback failed at stage:', stage, error);
    return NextResponse.redirect(new URL(`/?error=discord_login&stage=${stage}`, home));
  }
}
