import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

export const ORG_COOKIE_NAME = 'ec_org_token';
export const ADMIN_COOKIE_NAME = 'ec_admin_token';

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET environment variable is missing or too short.');
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload, expiresIn = '7d') {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());
}

export async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload;
  } catch {
    return null;
  }
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}

export async function requireOrgSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ORG_COOKIE_NAME)?.value;
  const payload = await verifyToken(token);

  if (!payload || payload.role !== 'ORG' || !payload.orgId) {
    return null;
  }

  const org = await prisma.organization.findUnique({
    where: { id: payload.orgId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logoUrl: true,
      description: true,
      isActive: true,
    },
  });

  if (!org || !org.isActive) {
    return null;
  }

  return { orgId: org.id, org };
}

export async function requireAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const payload = await verifyToken(token);

  if (!payload || payload.role !== 'ADMIN' || !payload.adminId) {
    return null;
  }

  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.adminId },
    select: { id: true, name: true, email: true },
  });

  if (!admin) return null;
  return { adminId: admin.id, admin };
}
