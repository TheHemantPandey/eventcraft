'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import { adminLoginSchema } from '@/validations/auth.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  function fillDemoCredentials() {
    setValue('email', 'admin@eventcraft.dev', { shouldValidate: true });
    setValue('password', 'Admin@123', { shouldValidate: true });
  }

  async function onSubmit(values) {
    setServerError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || 'Invalid credentials';
        setServerError(msg);
        toast({ title: 'Admin login failed', description: msg, variant: 'error' });
        return;
      }
      toast({ title: 'Signed in as Admin', variant: 'success' });
      router.push('/admin');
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
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <CardTitle className="text-2xl">Platform Admin Login</CardTitle>
            <CardDescription>
              Sign in to moderate organizations, events, and platform activity.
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
                <Label htmlFor="email">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@eventcraft.dev"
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

              <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In to Admin Console'
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemoCredentials}
                className="w-full text-xs text-slate-600 border-slate-200 hover:bg-slate-50"
              >
                Fill Demo Admin Credentials
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
