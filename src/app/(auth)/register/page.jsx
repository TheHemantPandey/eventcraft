'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowLeft } from 'lucide-react';
import { orgRegisterSchema } from '@/validations/auth.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orgRegisterSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      logoUrl: '',
      description: '',
    },
  });

  const logoUrl = watch('logoUrl');

  async function onSubmit(values) {
    setServerError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Could not register organization');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setServerError('Network error. Please try again.');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-lg">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to EventCraft
        </Link>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#EA580C] text-white font-bold text-sm">
              EC
            </div>
            <CardTitle className="text-2xl">Register Your Organization</CardTitle>
            <CardDescription>
              Create an organizer account to publish events and manage attendees.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {serverError}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="name">Organization Name *</Label>
                <Input
                  id="name"
                  placeholder="CraftLabs Tech Community"
                  {...register('name')}
                />
                {errors.name ? (
                  <p className="text-xs text-red-600">{errors.name.message}</p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Official Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="team@organization.org"
                    {...register('email')}
                  />
                  {errors.email ? (
                    <p className="text-xs text-red-600">{errors.email.message}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="+91 98450 12345"
                    {...register('phone')}
                  />
                  {errors.phone ? (
                    <p className="text-xs text-red-600">{errors.phone.message}</p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  {...register('password')}
                />
                {errors.password ? (
                  <p className="text-xs text-red-600">{errors.password.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label>Organization Logo</Label>
                <ImageUploadField
                  value={logoUrl}
                  onChange={(url) => setValue('logoUrl', url, { shouldValidate: true })}
                  folder="eventcraft/logos"
                  label="Upload organization logo (PNG, JPG, WEBP)"
                />
                {errors.logoUrl ? (
                  <p className="text-xs text-red-600">{errors.logoUrl.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">About Organization</Label>
                <Textarea
                  id="description"
                  placeholder="Briefly describe your community or organization..."
                  {...register('description')}
                />
                {errors.description ? (
                  <p className="text-xs text-red-600">{errors.description.message}</p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Organization Account'
                )}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              Already registered?{' '}
              <Link href="/login" className="font-medium text-[#EA580C] hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
