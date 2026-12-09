'use client';

import { ArrowUp, ArrowDown, Lock, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
  { value: 'file', label: 'File Upload (PDF/Image)' },
];

const PRESETS = [
  { label: 'College / University', type: 'short_text', placeholder: 'Enter your institution name' },
  { label: 'Course / Branch', type: 'short_text', placeholder: 'e.g., B.Tech CSE' },
  {
    label: 'Year of Study',
    type: 'dropdown',
    options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'],
  },
  { label: 'Company', type: 'short_text', placeholder: 'Current organization' },
  { label: 'Designation', type: 'short_text', placeholder: 'e.g., Software Engineer' },
  { label: 'Age', type: 'number', placeholder: '18' },
  { label: 'Gender', type: 'radio', options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'] },
  { label: 'Address', type: 'long_text', placeholder: 'City, State' },
];

export function FormBuilder({ fields, onChange, onSave, saving }) {
  const list = Array.isArray(fields) ? fields : [];

  function addCustomField(preset = null) {
    const id = `field_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const next = {
      id,
      label: preset ? preset.label : 'New Question',
      type: preset ? preset.type : 'short_text',
      required: false,
      locked: false,
      placeholder: preset?.placeholder || '',
      options: preset?.options || [],
      validation: {},
    };
    onChange([...list, next]);
  }

  function updateField(id, patch) {
    onChange(list.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function removeField(id) {
    onChange(list.filter((f) => f.id !== id));
  }

  function moveField(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8 space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Registration Form Fields</CardTitle>
              <CardDescription>
                Core participant fields are locked; add or customize any extra questions.
              </CardDescription>
            </div>
            <Button type="button" size="sm" onClick={() => addCustomField()} className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Field
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {list.map((field, idx) => {
              const hasOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type);
              return (
                <div
                  key={field.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {field.locked ? (
                        <Badge variant="default" className="gap-1">
                          <Lock className="h-3 w-3" /> Core Field
                        </Badge>
                      ) : (
                        <span className="font-mono text-xs text-slate-400">#{idx + 1}</span>
                      )}
                      <span className="text-sm font-semibold text-slate-900">
                        {field.label || 'Untitled'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={idx === 0}
                        onClick={() => moveField(idx, -1)}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={idx === list.length - 1}
                        onClick={() => moveField(idx, 1)}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      {!field.locked ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-red-600 hover:bg-red-50"
                          onClick={() => removeField(field.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Field Label</Label>
                      <Input
                        value={field.label}
                        disabled={field.locked}
                        onChange={(e) => updateField(field.id, { label: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <select
                        value={field.type}
                        disabled={field.locked}
                        onChange={(e) => updateField(field.id, { type: e.target.value })}
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 disabled:bg-slate-50"
                      >
                        {FIELD_TYPES.map((ft) => (
                          <option key={ft.value} value={ft.value}>
                            {ft.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Placeholder</Label>
                      <Input
                        value={field.placeholder || ''}
                        onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                        placeholder="Optional hint"
                      />
                    </div>
                  </div>

                  {hasOptions ? (
                    <div className="space-y-1">
                      <Label className="text-xs">Options (comma-separated)</Label>
                      <Input
                        value={(field.options || []).join(', ')}
                        onChange={(e) =>
                          updateField(field.id, {
                            options: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Option A, Option B, Option C"
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(field.required)}
                        disabled={field.locked}
                        onChange={(e) => updateField(field.id, { required: e.target.checked })}
                        className="h-4 w-4 accent-[#EA580C]"
                      />
                      Mandatory field
                    </label>

                    {!field.locked && (field.type === 'short_text' || field.type === 'long_text') ? (
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span>Min chars:</span>
                        <Input
                          type="number"
                          className="h-7 w-16 text-xs"
                          value={field.validation?.minLength || ''}
                          onChange={(e) =>
                            updateField(field.id, {
                              validation: { ...(field.validation || {}), minLength: e.target.value },
                            })
                          }
                        />
                        <span>Max:</span>
                        <Input
                          type="number"
                          className="h-7 w-16 text-xs"
                          value={field.validation?.maxLength || ''}
                          onChange={(e) =>
                            updateField(field.id, {
                              validation: { ...(field.validation || {}), maxLength: e.target.value },
                            })
                          }
                        />
                      </div>
                    ) : null}

                    {!field.locked && field.type === 'number' ? (
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span>Min:</span>
                        <Input
                          type="number"
                          className="h-7 w-16 text-xs"
                          value={field.validation?.min ?? ''}
                          onChange={(e) =>
                            updateField(field.id, {
                              validation: { ...(field.validation || {}), min: e.target.value },
                            })
                          }
                        />
                        <span>Max:</span>
                        <Input
                          type="number"
                          className="h-7 w-16 text-xs"
                          value={field.validation?.max ?? ''}
                          onChange={(e) =>
                            updateField(field.id, {
                              validation: { ...(field.validation || {}), max: e.target.value },
                            })
                          }
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}

            <Button type="button" onClick={onSave} disabled={saving} className="w-full">
              {saving ? 'Saving Form...' : 'Save Registration Form'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right: 1-Click Presets */}
      <div className="lg:col-span-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Field Presets</CardTitle>
            <CardDescription>Click to append common attendee questions.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addCustomField(preset)}
                className="gap-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                {preset.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
