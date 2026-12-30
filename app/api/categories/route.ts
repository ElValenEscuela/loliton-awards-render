import { NextResponse } from 'next/server';
import { supabase } from '@/lib/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = supabase();
    const { data: cats, error: categoriesError } = await db
      .from('categories')
      .select('id, name, sort_order')
      .order('sort_order');
    if (categoriesError) throw categoriesError;

    const { data: nominees, error: nomineesError } = await db
      .from('nominees')
      .select('id, category_id, name, image_url')
      .order('name');
    if (nomineesError) throw nomineesError;

    return NextResponse.json({
      categories: (cats || []).map((category) => ({
        ...category,
        nominees: (nominees || [])
          .filter((nominee) => nominee.category_id === category.id)
          .map((nominee) => ({ ...nominee, clip_url: null })),
      })),
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || String(e), code: e?.code, details: e?.details, hint: e?.hint },
      { status: 500 },
    );
  }
}
