'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowLeft } from 'lucide-react';
import { orgRegisterSchema } from '@/validations/auth.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { useToast } from '@/components/ui/toast';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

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

  function handleLogoSelect(file) {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handleLogoClear() {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(null);
    setLogoPreview('');
    setValue('logoUrl', '', { shouldValidate: true });
  }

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
        const msg = data.error || 'Could not register organization';
        setServerError(msg);
        toast({ title: 'Registration failed', description: msg, variant: 'error' });
        return;
      }

      if (logoFile) {
        try {
          const formData = new FormData();
          formData.append('file', logoFile);
          formData.append('folder', 'eventcraft/logos');

          const uploadRes = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });
          const uploadData = await uploadRes.json();
          if (!uploadRes.ok || !uploadData.url) {
            throw new Error(uploadData.error || 'Logo upload failed');
          }

          const patchRes = await fetch('/api/auth/me', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: values.name,
              phone: values.phone,
              logoUrl: uploadData.url,
              description: values.description || '',
            }),
          });
          if (!patchRes.ok) {
            throw new Error('Could not save organization logo');
          }
          toast({ title: 'Account created!', description: 'Welcome to EventCraft.', variant: 'success' });
        } catch {
          toast({
            title: 'Account created',
            description: 'Your logo could not be uploaded right now. You can add it later in Settings.',
            variant: 'info',
          });
        }
      } else {
        toast({ title: 'Account created!', description: 'Welcome to EventCraft.', variant: 'success' });
      }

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
            <div className="mb-2">
              <BrandLogo size={34} showText={false} />
            </div>
            <CardTitle className="text-2xl">Register Your Organization</CardTitle>
            <CardDescription>
              Create an organizer account to publish events and manage attendees.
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
                <PasswordInput
                  id="password"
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
                  value={logoPreview}
                  onChange={handleLogoClear}
                  onFileSelect={handleLogoSelect}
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
