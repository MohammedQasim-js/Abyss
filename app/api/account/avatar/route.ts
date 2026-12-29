import { NextRequest, NextResponse } from 'next/server';
import { readBoundedMultipartFormData } from '@/lib/http/bounded-multipart';
import { MAX_AVATAR_BYTES, validateAvatarUploadMeta } from '@/lib/supabase/config';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';

const AVATAR_BUCKET = 'avatars';

export async function POST(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  // Enforce the multipart body cap against both Content-Length and the actual
  // streamed bytes before FormData parsing so chunked/spoofed uploads cannot
  // force unbounded server memory usage.
  const parsedForm = await readBoundedMultipartFormData(req, {
    maxContentBytes: MAX_AVATAR_BYTES,
    invalidContentTypeMessage: 'Expected multipart/form-data upload.',
    invalidBodyMessage: 'Expected multipart/form-data upload.',
    tooLargeMessage: 'Avatar image must be 2 MB or smaller.',
  });
  if (!parsedForm.ok) {
    return NextResponse.json({ error: parsedForm.error }, { status: parsedForm.status });
  }
  const formData = parsedForm.formData;

  const file = formData.get('avatar');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Select an image file to upload.' }, { status: 400 });
  }

  // Reject oversized files before buffering the whole image into server memory.
  if (file.size > MAX_AVATAR_BYTES) {
    return NextResponse.json(
      { error: 'Avatar image must be 2 MB or smaller.' },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  const validation = validateAvatarUploadMeta({
    mimeType: file.type,
    sizeBytes: bytes.byteLength,
    headerBytes: bytes.subarray(0, 16),
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const objectPath = `${auth.user.id}/avatar.${validation.ext}`;

  const { error: uploadError } = await auth.supabase.storage
    .from(AVATAR_BUCKET)
    .upload(objectPath, bytes, {
      contentType: validation.mime,
      upsert: true,
      cacheControl: '3600',
    });

  if (uploadError) {
    return NextResponse.json(
      {
        error:
          'Unable to upload avatar to Supabase Storage. Ensure the avatars bucket migration has been applied.',
      },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from(AVATAR_BUCKET).getPublicUrl(objectPath);

  const cacheBustedUrl = `${publicUrl}?v=${Date.now()}`;

  const { data: profile, error: profileError } = await auth.supabase
    .from('profiles')
    .upsert({ id: auth.user.id, avatar_url: cacheBustedUrl }, { onConflict: 'id' })
    .select('id, display_name, avatar_url, created_at')
    .single();

  if (profileError) {
    return NextResponse.json(
      formatSupabaseDbError(
        profileError,
        'Avatar uploaded, but profile link could not be saved.',
        'avatar:POST'
      ),
      { status: 500 }
    );
  }

  // Best-effort cleanup of stale avatar objects from earlier formats so a user
  // folder does not accumulate unused images after changing formats.
  const stalePaths = ['png', 'jpg', 'webp']
    .filter((ext) => ext !== validation.ext)
    .map((ext) => `${auth.user.id}/avatar.${ext}`);
  if (stalePaths.length > 0) {
    await auth.supabase.storage.from(AVATAR_BUCKET).remove(stalePaths).catch(() => null);
  }

  return NextResponse.json({ profile, avatarUrl: cacheBustedUrl });
}

export async function DELETE(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const candidatePaths = [
    `${auth.user.id}/avatar.png`,
    `${auth.user.id}/avatar.jpg`,
    `${auth.user.id}/avatar.webp`,
  ];

  try {
    await auth.supabase.storage.from(AVATAR_BUCKET).remove(candidatePaths);
  } catch {
    // Best-effort object cleanup; clearing the profile link is still valid
    // and orphaned objects can be retried by a later upload/delete.
  }

  const { data: profile, error } = await auth.supabase
    .from('profiles')
    .upsert({ id: auth.user.id, avatar_url: null }, { onConflict: 'id' })
    .select('id, display_name, avatar_url, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to clear avatar right now.', 'avatar:DELETE'),
      { status: 500 }
    );
  }

  return NextResponse.json({ profile });
}
