import { Calendar, Clock, MapPin, Globe, CheckCircle2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { SectionRenderer } from './SectionRenderer';

export function TemplateEditorial({ event, config, registrationSlot }) {
  const theme = config?.theme || {};
  const hero = config?.hero || {};
  const sections = Array.isArray(config?.sections) ? config.sections : [];
  const accentColor = theme.accentColor || '#EA580C';
  const bannerUrl = hero.bannerUrl || event.bannerUrl;
  const highlights = Array.isArray(hero.highlights) ? hero.highlights : [];
  const gallery = Array.isArray(event.galleryImages) ? event.galleryImages : [];

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-white text-slate-900 break-words"
      style={{ fontFamily: theme.fontFamily || 'inherit' }}
    >
      <header className="border-b border-slate-200 bg-[#FAFAF9]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            {event.logoUrl ? (
              <img
                src={event.logoUrl}
                alt={event.name}
                className="h-8 w-8 rounded-lg border border-slate-200 bg-white object-cover"
              />
            ) : null}
            <span
              className="rounded-md px-2.5 py-0.5 text-white"
              style={{ backgroundColor: accentColor }}
            >
              {event.category}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              {event.mode === 'ONLINE' ? (
                <>
                  <Globe className="h-3.5 w-3.5" /> Online
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5" /> In-Person
                </>
              )}
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {hero.heading || event.name}
          </h1>

          {hero.subheading ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {hero.subheading}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-200 pt-5 text-sm text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm">
              <Calendar className="h-4 w-4" style={{ color: accentColor }} />
              {formatDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm">
              <Clock className="h-4 w-4" style={{ color: accentColor }} />
              {event.startTime} – {event.endTime}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
              <MapPin className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
              {event.mode === 'ONLINE' ? 'Online Link (sent after registration)' : event.venue}
            </span>
          </div>

          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt={event.name}
              className="mt-8 max-h-80 w-full rounded-xl border border-slate-200 object-cover"
            />
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-10 divide-y divide-slate-100">
            {highlights.length > 0 ? (
              <div className="space-y-2 pb-4">
                <h2 className="text-lg font-bold text-slate-900">Highlights</h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentColor }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {sections.map((section) => (
              <div key={section.id} className="pt-8 first:pt-0">
                <SectionRenderer section={section} accentColor={accentColor} />
              </div>
            ))}

            {gallery.length > 0 ? (
              <div className="pt-8 space-y-3">
                <h2 className="text-xl font-bold text-slate-900">Gallery</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gallery.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="h-32 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {event.promoVideoUrl ? (
              <div className="pt-8 space-y-2">
                <h2 className="text-xl font-bold text-slate-900">Promotional Video</h2>
                <a
                  href={event.promoVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                  style={{ color: accentColor }}
                >
                  Watch Event Promo Video ↗
                </a>
              </div>
            ) : null}
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-6">{registrationSlot}</div>
          </aside>
        </div>
      </main>
    </div>
  );
}
