import { NextResponse } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { requireOrgSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request) {
  try {
    const formData = await request.formData();
    const session = await requireOrgSession();

    if (!session) {
      const eventSlug = String(formData.get('eventSlug') || '').trim();
      if (!eventSlug) {
        return NextResponse.json({ error: 'Unauthorized upload request.' }, { status: 401 });
      }

      const event = await prisma.event.findUnique({
        where: { slug: eventSlug },
        select: {
          status: true,
          formSchema: true,
          organization: { select: { isActive: true } },
        },
      });

      const hasFileField =
        Array.isArray(event?.formSchema) && event.formSchema.some((f) => f?.type === 'file');

      if (!event || !event.organization?.isActive || event.status !== 'PUBLISHED' || !hasFileField) {
        return NextResponse.json(
          { error: 'File uploads are not enabled for this event.' },
          { status: 403 }
        );
      }
    }

    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'eventcraft/uploads');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, PDF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size exceeds 5MB limit.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadToCloudinary(buffer, {
      folder,
      resourceType: file.type === 'application/pdf' ? 'raw' : 'image',
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: err.message || 'File upload failed.' },
      { status: 500 }
    );
  }
}
