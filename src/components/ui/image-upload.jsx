'use client';

import { useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ImageUploadField({
  value,
  onChange,
  onUploadingChange,
  onFileSelect,
  folder = 'eventcraft/uploads',
  label = 'Upload image',
  accept = 'image/jpeg,image/png,image/webp,image/gif',
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    if (onFileSelect) {
      const allowedTypes = accept
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        setError('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF.');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size exceeds 5MB limit.');
        e.target.value = '';
        return;
      }
      onFileSelect(file);
      e.target.value = '';
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }
      onChange(data.url);
    } catch (err) {
      setError(err.message || 'Could not upload file');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2 pr-3">
          <img
            src={value}
            alt={label}
            className="h-14 w-14 rounded-md object-cover border border-slate-200 bg-white"
          />
          <div className="min-w-0 max-w-[200px]">
            <p className="truncate text-xs font-medium text-slate-700">
              {value.startsWith('blob:') ? 'Selected' : 'Uploaded'}
            </p>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {value.startsWith('blob:') ? 'Uploads on account creation' : value}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-500 hover:text-red-600"
            onClick={() => onChange('')}
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-600 hover:border-[#EA580C] hover:bg-orange-50/30 transition-colors">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#EA580C]" />
              <span>Uploading to Cloudinary...</span>
            </>
          ) : (
            <>
              <ImageIcon className="h-4 w-4 text-slate-400" />
              <span>{label}</span>
              <Upload className="ml-1 h-3.5 w-3.5 text-slate-400" />
            </>
          )}
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
