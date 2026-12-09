import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { orgLoginSchema } from '@/validations/auth.schema';
import { ORG_COOKIE_NAME, getCookieOptions, signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = orgLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const org = await prisma.organization.findUnique({ where: { email } });

    if (!org) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!org.isActive) {
      return NextResponse.json(
        { error: 'This organization account has been deactivated by the platform admin.' },
        { status: 403 }
      );
    }

    const isValid = await bcrypt.compare(password, org.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = await signToken({ role: 'ORG', orgId: org.id, email: org.email });
    const response = NextResponse.json({
      organization: {
        id: org.id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logoUrl: org.logoUrl,
        description: org.description,
      },
    });
    response.cookies.set(ORG_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 500 });
  }
}
