
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = supabase();

    const { data: cats, error } = await db
      .from('categories')
      .select('*');

    if (error) throw error;

    const { data: nominees, error: ne } = await db
      .from('nominees')
      .select('id, category_id, name')
      .order('name');

    if (ne) throw ne;

    return NextResponse.json({
      categories: (cats || []).map(c => ({
        ...c,
        nominees: (nominees || []).filter(
          n => n.category_id === c.id
        )
      }))
    });

  } catch (e: any) {
    return NextResponse.json(
      {
        error: e?.message || String(e),
        code: e?.code,
        details: e?.details,
        hint: e?.hint
      },
      { status: 500 }
    );
  }
}

  
