import { NextResponse } from 'next/server';import {getSession,isAdmin} from '@/lib/server';
export async function GET(){const user=await getSession();return NextResponse.json({user:user?{...user,admin:isAdmin(user.id)}:null});}
