import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { adminLoginSchema } from '@/validations/auth.schema';
import { ADMIN_COOKIE_NAME, getCookieOptions, signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    const token = await signToken({ role: 'ADMIN', adminId: admin.id, email: admin.email });
    const response = NextResponse.json({
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 500 });
  }
}
