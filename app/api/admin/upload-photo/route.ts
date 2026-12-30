import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdmin, supabase } from '@/lib/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user || !isAdmin(user.id)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }

  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Seleccioná una foto.' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'El archivo debe ser una imagen.' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'La foto no puede superar los 5 MB.' }, { status: 400 });
    }

    const db = supabase();
    const bucket = 'nominee-photos';
    const { data: buckets, error: listError } = await db.storage.listBuckets();
    if (listError) throw listError;
    if (!buckets.some((item) => item.name === bucket)) {
      const { error: createError } = await db.storage.createBucket(bucket, {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ['image/*'],
      });
      if (createError && !createError.message.toLowerCase().includes('already exists')) {
        throw createError;
      }
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80) || 'photo';
    const path = `${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await db.storage.from(bucket).upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
      cacheControl: '3600',
    });
    if (uploadError) throw uploadError;

    const { data } = db.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ ok: true, url: data.publicUrl });
  } catch (error) {
    console.error('[admin photo upload]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'No se pudo subir la foto.' },
      { status: 500 },
    );
  }
}
