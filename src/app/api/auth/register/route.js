import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { orgRegisterSchema } from '@/validations/auth.schema';
import { ORG_COOKIE_NAME, getCookieOptions, signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = orgRegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration data' },
        { status: 400 }
      );
    }

    const { name, email, phone, password, logoUrl, description } = parsed.data;

    const existing = await prisma.organization.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'An organization with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const org = await prisma.organization.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        logoUrl: logoUrl || null,
        description: description || null,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        description: true,
      },
    });

    const token = await signToken({ role: 'ORG', orgId: org.id, email: org.email });
    const response = NextResponse.json({ organization: org }, { status: 201 });
    response.cookies.set(ORG_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Unable to register organization.' }, { status: 500 });
  }
}
