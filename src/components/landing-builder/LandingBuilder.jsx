'use client';

import { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Eye,
  GripVertical,
  Monitor,
  Smartphone,
  Plus,
  Trash2,
  Maximize2,
  X,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';
import { LandingPageView } from '@/components/public-event/LandingPageView';

const FONTS = [
  'Plus Jakarta Sans',
  'Inter',
  'Georgia, serif',
  'JetBrains Mono, monospace',
];

const SECTION_TEMPLATES = [
  { type: 'about', label: 'About the Event', defaultData: (ev) => ({ content: ev?.description || '' }) },
  { type: 'schedule', label: 'Event Schedule', defaultData: () => ({ items: [] }) },
  { type: 'speakers', label: 'Speakers / Guests', defaultData: () => ({ items: [] }) },
  { type: 'sponsors', label: 'Sponsors', defaultData: () => ({ items: [] }) },
  {
    type: 'venue',
    label: 'Venue Details',
    defaultData: (ev) => ({ address: ev?.venue || '', notes: '' }),
  },
  { type: 'faqs', label: 'FAQs', defaultData: () => ({ items: [] }) },
  {
    type: 'contact',
    label: 'Contact Information',
    defaultData: (ev) => ({
      email: ev?.contactEmail || '',
      phone: ev?.contactPhone || '',
      notes: '',
    }),
  },
];

export function LandingBuilder({ event, value, onChange, onSave, saving }) {
  const [viewport, setViewport] = useState('desktop');
  const [fullPreview, setFullPreview] = useState(false);
  const [newHighlight, setNewHighlight] = useState('');
  const [newSectionType, setNewSectionType] = useState('about');
  const [expandedSec, setExpandedSec] = useState(value?.sections?.[0]?.id || 'sec-about');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const config = value || {};
  const theme = config.theme || {
    primaryColor: '#0F172A',
    accentColor: '#EA580C',
    fontFamily: 'Plus Jakarta Sans',
  };
  const hero = config.hero || { heading: '', subheading: '', highlights: [], bannerUrl: '' };
  const sections = Array.isArray(config.sections) ? config.sections : [];

  function updateTheme(key, val) {
    onChange({ ...config, theme: { ...theme, [key]: val } });
  }

  function updateHero(key, val) {
    onChange({ ...config, hero: { ...hero, [key]: val } });
  }

  function addHighlight() {
    if (!newHighlight.trim()) return;
    updateHero('highlights', [...(hero.highlights || []), newHighlight.trim()]);
    setNewHighlight('');
  }

  function removeHighlight(idx) {
    updateHero(
      'highlights',
      (hero.highlights || []).filter((_, i) => i !== idx)
    );
  }

  function moveSection(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({ ...config, sections: copy });
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = sections.findIndex((s) => s.id === active.id);
    const newIdx = sections.findIndex((s) => s.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      onChange({ ...config, sections: arrayMove(sections, oldIdx, newIdx) });
    }
  }

  function updateSection(id, patch) {
    onChange({
      ...config,
      sections: sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function updateSectionData(id, dataPatch) {
    onChange({
      ...config,
      sections: sections.map((s) =>
        s.id === id ? { ...s, data: { ...(s.data || {}), ...dataPatch } } : s
      ),
    });
  }

  function addSection(type) {
    const tpl = SECTION_TEMPLATES.find((t) => t.type === type);
    if (!tpl) return;
    const id = `sec-${type}-${Date.now().toString(36)}`;
    const nextSec = {
      id,
      type: tpl.type,
      title: tpl.label,
      enabled: true,
      data: tpl.defaultData(event),
    };
    onChange({ ...config, sections: [...sections, nextSec] });
    setExpandedSec(id);
  }

  function removeSection(id) {
    onChange({
      ...config,
      sections: sections.filter((s) => s.id !== id),
    });
    if (expandedSec === id) setExpandedSec('');
  }

  const previewRegistrationPlaceholder = (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
      <p className="text-sm font-semibold text-slate-900">Registration Preview</p>
      <p className="text-xs text-slate-500">
        Your dynamic registration form and ticket tiers appear here on the live page.
      </p>
      <div className="h-9 rounded-lg bg-slate-100" />
      <div className="h-9 rounded-lg bg-slate-100" />
      <div
        className="h-10 rounded-lg text-center text-sm font-medium leading-10 text-white"
        style={{ backgroundColor: theme.accentColor || '#EA580C' }}
      >
        Complete Registration
      </div>
    </div>
  );

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Left: Editor Controls */}
      <div className="xl:col-span-5 space-y-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Appearance &amp; Theme</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Layout Template</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'modern-summit', label: 'Modern Summit' },
                  { id: 'minimal-editorial', label: 'Minimal Editorial' },
                ].map((tpl) => {
                  const active = (config.templateId || 'modern-summit') === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onChange({ ...config, templateId: tpl.id })}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#EA580C] bg-orange-50 text-[#EA580C]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Hero Background</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.primaryColor || '#0F172A'}
                    onChange={(e) => updateTheme('primaryColor', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-600">{theme.primaryColor}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Brand Accent</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.accentColor || '#EA580C'}
                    onChange={(e) => updateTheme('accentColor', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-600">{theme.accentColor}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Font Family</Label>
              <select
                value={theme.fontFamily || 'Plus Jakarta Sans'}
                onChange={(e) => updateTheme('fontFamily', e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Hero &amp; Highlights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="space-y-1">
              <Label>Page Heading</Label>
              <Input
                value={hero.heading || ''}
                onChange={(e) => updateHero('heading', e.target.value)}
                placeholder="Event headline"
              />
            </div>
            <div className="space-y-1">
              <Label>Subheading</Label>
              <Textarea
                rows={2}
                value={hero.subheading || ''}
                onChange={(e) => updateHero('subheading', e.target.value)}
                placeholder="Short pitch for visitors"
              />
            </div>
            <div className="space-y-1">
              <Label>Custom Hero Banner</Label>
              <ImageUploadField
                value={hero.bannerUrl || ''}
                onChange={(url) => updateHero('bannerUrl', url)}
                folder="eventcraft/banners"
                label="Upload custom banner"
              />
            </div>
            <div className="space-y-2">
              <Label>Key Highlights</Label>
              <div className="flex gap-2">
                <Input
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  placeholder="e.g. Hands-on workshops"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={addHighlight}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {(hero.highlights || []).map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                >
                  <span className="truncate">{h}</span>
                  <button
                    type="button"
                    onClick={() => removeHighlight(i)}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Page Sections (Drag or Reorder)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {sections.map((sec, index) => (
                  <SortableSectionCard
                    key={sec.id}
                    sec={sec}
                    index={index}
                    total={sections.length}
                    isOpen={expandedSec === sec.id}
                    onToggleOpen={() =>
                      setExpandedSec(expandedSec === sec.id ? '' : sec.id)
                    }
                    onMove={moveSection}
                    onRemove={() => removeSection(sec.id)}
                    onUpdate={(patch) => updateSection(sec.id, patch)}
                    onUpdateData={(patch) => updateSectionData(sec.id, patch)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <select
                value={newSectionType}
                onChange={(e) => setNewSectionType(e.target.value)}
                aria-label="Section type to add"
                className="flex h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
              >
                {SECTION_TEMPLATES.map((tpl) => (
                  <option key={tpl.type} value={tpl.type}>
                    {tpl.label}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addSection(newSectionType)}
                className="gap-1 shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Section
              </Button>
            </div>
          </CardContent>
        </Card>

        <Button type="button" onClick={onSave} disabled={saving} className="w-full">
          {saving ? 'Saving Landing Page...' : 'Save Landing Page Changes'}
        </Button>
      </div>

      {/* Right: Instant Split-Screen Live Preview */}
      <div className="xl:col-span-7 space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Eye className="h-4 w-4 text-[#EA580C]" />
            Instant Live Preview
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={viewport === 'desktop' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewport('desktop')}
              className="gap-1.5"
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </Button>
            <Button
              type="button"
              variant={viewport === 'mobile' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewport('mobile')}
              className="gap-1.5"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFullPreview(true)}
              className="gap-1"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-100 p-2 sm:p-3 overflow-y-auto overflow-x-hidden max-h-[780px]">
          <div
            className={`mx-auto overflow-x-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-all ${
              viewport === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
            }`}
          >
            <LandingPageView
              event={event}
              landingConfig={config}
              registrationSlot={previewRegistrationPlaceholder}
            />
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {fullPreview ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 sm:p-6">
          <div
            className={`mx-auto overflow-hidden rounded-xl bg-white shadow-xl transition-all ${
              viewport === 'mobile' ? 'w-full max-w-[390px]' : 'w-full max-w-6xl'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-semibold text-slate-900">
                Full-Screen Preview ({viewport === 'mobile' ? 'Mobile' : 'Desktop'})
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant={viewport === 'desktop' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewport('desktop')}
                  className="gap-1"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Desktop</span>
                </Button>
                <Button
                  type="button"
                  variant={viewport === 'mobile' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewport('mobile')}
                  className="gap-1"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Mobile</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setFullPreview(false)}>
                  <X className="h-4 w-4" />
                  Close
                </Button>
              </div>
            </div>
            <div className="overflow-x-hidden">
              <LandingPageView
                event={event}
                landingConfig={config}
                registrationSlot={previewRegistrationPlaceholder}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SectionItemsEditor({ type, items, onChange }) {
  function addItem() {
    const empty =
      type === 'schedule'
        ? { time: '10:00 AM', title: '', description: '' }
        : type === 'speakers'
        ? { name: '', role: '', bio: '', imageUrl: '' }
        : type === 'sponsors'
        ? { name: '', tier: 'Partner', logoUrl: '' }
        : { question: '', answer: '' };
    onChange([...items, empty]);
  }

  function updateItem(idx, key, val) {
    onChange(items.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  }

  function removeItem(idx) {
    onChange(items.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="text-xs text-red-600 hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>

          {type === 'schedule' ? (
            <>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="09:30 AM"
                  value={item.time}
                  onChange={(e) => updateItem(idx, 'time', e.target.value)}
                />
                <Input
                  className="col-span-2"
                  placeholder="Session title"
                  value={item.title}
                  onChange={(e) => updateItem(idx, 'title', e.target.value)}
                />
              </div>
              <Input
                placeholder="Brief description"
                value={item.description}
                onChange={(e) => updateItem(idx, 'description', e.target.value)}
              />
            </>
          ) : null}

          {type === 'speakers' ? (
            <>
              <Input
                placeholder="Speaker name"
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
              />
              <Input
                placeholder="Role / Company"
                value={item.role}
                onChange={(e) => updateItem(idx, 'role', e.target.value)}
              />
              <Input
                placeholder="Short bio"
                value={item.bio}
                onChange={(e) => updateItem(idx, 'bio', e.target.value)}
              />
              <ImageUploadField
                value={item.imageUrl || ''}
                onChange={(url) => updateItem(idx, 'imageUrl', url)}
                folder="eventcraft/speakers"
                label="Upload speaker photo"
              />
            </>
          ) : null}

          {type === 'sponsors' ? (
            <>
              <Input
                placeholder="Sponsor name"
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
              />
              <Input
                placeholder="Tier (Gold, Community)"
                value={item.tier}
                onChange={(e) => updateItem(idx, 'tier', e.target.value)}
              />
              <ImageUploadField
                value={item.logoUrl || ''}
                onChange={(url) => updateItem(idx, 'logoUrl', url)}
                folder="eventcraft/sponsors"
                label="Upload sponsor logo"
              />
            </>
          ) : null}

          {type === 'faqs' ? (
            <>
              <Input
                placeholder="Question"
                value={item.question}
                onChange={(e) => updateItem(idx, 'question', e.target.value)}
              />
              <Textarea
                rows={2}
                placeholder="Answer"
                value={item.answer}
                onChange={(e) => updateItem(idx, 'answer', e.target.value)}
              />
            </>
          ) : null}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem} className="w-full gap-1">
        <Plus className="h-3.5 w-3.5" />
        Add Item
      </Button>
    </div>
  );
}

function SortableSectionCard({
  sec,
  index,
  total,
  isOpen,
  onToggleOpen,
  onMove,
  onRemove,
  onUpdate,
  onUpdateData,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sec.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 bg-slate-50/70 px-3 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab text-slate-400 hover:text-slate-600 active:cursor-grabbing"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <input
            type="checkbox"
            checked={Boolean(sec.enabled)}
            onChange={(e) => onUpdate({ enabled: e.target.checked })}
            className="h-4 w-4 accent-[#EA580C] cursor-pointer"
          />
          <button
            type="button"
            onClick={onToggleOpen}
            className="truncate text-left text-sm font-medium text-slate-900 cursor-pointer"
          >
            {sec.title}
          </button>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
            aria-label="Move section down"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-red-600 hover:bg-red-50"
            onClick={onRemove}
            aria-label="Remove section"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {isOpen ? (
        <div className="border-t border-slate-200 p-3.5 space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Section Heading</Label>
            <Input
              value={sec.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
            />
          </div>

          {sec.type === 'about' ? (
            <div className="space-y-1">
              <Label className="text-xs">About Content</Label>
              <Textarea
                rows={4}
                value={sec.data?.content || ''}
                onChange={(e) => onUpdateData({ content: e.target.value })}
              />
            </div>
          ) : null}

          {sec.type === 'venue' ? (
            <div className="space-y-2">
              <Input
                placeholder="Address or meeting instructions"
                value={sec.data?.address || ''}
                onChange={(e) => onUpdateData({ address: e.target.value })}
              />
              <Input
                placeholder="Directions / parking notes"
                value={sec.data?.notes || ''}
                onChange={(e) => onUpdateData({ notes: e.target.value })}
              />
            </div>
          ) : null}

          {sec.type === 'contact' ? (
            <div className="space-y-2">
              <Input
                placeholder="Contact email"
                value={sec.data?.email || ''}
                onChange={(e) => onUpdateData({ email: e.target.value })}
              />
              <Input
                placeholder="Contact phone"
                value={sec.data?.phone || ''}
                onChange={(e) => onUpdateData({ phone: e.target.value })}
              />
              <Input
                placeholder="Support note"
                value={sec.data?.notes || ''}
                onChange={(e) => onUpdateData({ notes: e.target.value })}
              />
            </div>
          ) : null}

          {['schedule', 'speakers', 'sponsors', 'faqs'].includes(sec.type) ? (
            <SectionItemsEditor
              type={sec.type}
              items={sec.data?.items || []}
              onChange={(items) => onUpdateData({ items })}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
