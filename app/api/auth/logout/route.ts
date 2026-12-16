import {NextResponse} from 'next/server';import {cookies} from 'next/headers';
export async function GET(){const jar=await cookies();jar.delete('la_session');return NextResponse.redirect(new URL('/',process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000'));}
