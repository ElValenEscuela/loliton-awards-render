import { NextResponse } from 'next/server';
import { supabase } from '@/lib/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = supabase();
    const { data: cats, error } = await db
      .from('categories')
      .select('*')
      .order('sort_order');

    if (error) throw error;

    // If the database has not been updated with image_url yet,
    // still return categories and nominees so the voting page works.
    let nominees: any[] = [];
    const withImages = await db
      .from('nominees')
      .select('id, category_id, name, image_url, clip_url')
      .order('name');

    if (withImages.error) {
      const missingImageColumn =
        withImages.error.code === '42703' ||
        withImages.error.message?.includes('image_url');

      if (!missingImageColumn) throw withImages.error;

      const withoutImages = await db
        .from('nominees')
        .select('id, category_id, name, clip_url')
        .order('name');

      if (withoutImages.error) throw withoutImages.error;
      nominees = (withoutImages.data || []).map((n: any) => ({
        ...n,
        image_url: null,
      }));
    } else {
      nominees = withImages.data || [];
    }

    return NextResponse.json({
      categories: (cats || []).map((c: any) => ({
        ...c,
        nominees: nominees.filter((n: any) => n.category_id === c.id),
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
