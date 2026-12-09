'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowLeft } from 'lucide-react';
import { orgLoginSchema } from '@/validations/auth.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { useToast } from '@/components/ui/toast';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orgLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  function fillDemoCredentials() {
    setValue('email', 'org@craftlabs.in', { shouldValidate: true });
    setValue('password', 'CraftLabs@123', { shouldValidate: true });
  }

  async function onSubmit(values) {
    setServerError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Invalid credentials';
        setServerError(msg);
        toast({ title: 'Sign in failed', description: msg, variant: 'error' });
        return;
      }
      toast({ title: 'Welcome back!', description: 'Signed in to your dashboard.', variant: 'success' });
      router.push('/dashboard');
      router.refresh();
    } catch {
      setServerError('Network error. Please try again.');
      toast({ title: 'Network error', description: 'Please try again.', variant: 'error' });
    }
  }

  function onInvalid(formErrors) {
    const first = Object.values(formErrors)[0]?.message || 'Please fill in all required fields.';
    toast({ title: 'Missing or invalid field', description: first, variant: 'error' });
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to EventCraft
        </Link>

        <Card>
          <CardHeader>
            <div className="mb-2">
              <BrandLogo size={34} showText={false} />
            </div>
            <CardTitle className="text-2xl">Organization Sign In</CardTitle>
            <CardDescription>
              Access your organization dashboard, events, and registrations.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
              {serverError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {serverError}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="email">Organization Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="org@craftlabs.in"
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <PasswordInput
                  id="password"
                  placeholder="••••••••"
                  {...register('password')}
                />
                {errors.password ? (
                  <p className="text-xs text-red-600">{errors.password.message}</p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemoCredentials}
                className="w-full text-xs text-slate-600 border-slate-200 hover:bg-slate-50"
              >
                Fill Demo Organization Credentials
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              New organization?{' '}
              <Link href="/register" className="font-medium text-[#EA580C] hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
