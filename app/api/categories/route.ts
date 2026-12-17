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

    // Keep the public categories page independent from optional nominee
    // fields (image_url and clip_url) that may not exist in older databases.
    const { data: nominees, error: nomineesError } = await db
      .from('nominees')
      .select('id, category_id, name')
      .order('name');

    if (nomineesError) throw nomineesError;

    return NextResponse.json({
      categories: (cats || []).map((category: any) => ({
        ...category,
        nominees: (nominees || [])
          .filter((nominee: any) => nominee.category_id === category.id)
          .map((nominee: any) => ({
            ...nominee,
            image_url: null,
            clip_url: null,
          })),
      })),
    });
  } catch (e: any) {
    return NextResponse.json(
      {
        error: e?.message || String(e),
        code: e?.code,
        details: e?.details,
        hint: e?.hint,
      },
      { status: 500 },
    );
  }
}
