import { Calendar, Clock, MapPin, Globe, CheckCircle2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { SectionRenderer } from './SectionRenderer';

export function TemplateModern({ event, config, registrationSlot }) {
  const theme = config?.theme || {};
  const hero = config?.hero || {};
  const sections = Array.isArray(config?.sections) ? config.sections : [];
  const primaryColor = theme.primaryColor || '#0F172A';
  const accentColor = theme.accentColor || '#EA580C';
  const bannerUrl = hero.bannerUrl || event.bannerUrl;
  const highlights = Array.isArray(hero.highlights) ? hero.highlights : [];
  const gallery = Array.isArray(event.galleryImages) ? event.galleryImages : [];

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#FAFAF9] text-slate-900 break-words"
      style={{ fontFamily: theme.fontFamily || 'inherit' }}
    >
      {/* Hero */}
      <header style={{ backgroundColor: primaryColor }} className="text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className={bannerUrl ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
              <div className="flex flex-wrap items-center gap-2.5">
                {event.logoUrl ? (
                  <img
                    src={event.logoUrl}
                    alt={event.name}
                    className="h-9 w-9 rounded-lg border border-white/20 bg-white object-cover"
                  />
                ) : null}
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  {event.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-xs text-white/90">
                  {event.mode === 'ONLINE' ? (
                    <>
                      <Globe className="h-3.5 w-3.5" /> Online Event
                    </>
                  ) : (
                    <>
                      <MapPin className="h-3.5 w-3.5" /> In-Person
                    </>
                  )}
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {hero.heading || event.name}
              </h1>

              {hero.subheading ? (
                <p className="max-w-2xl text-base text-white/80 sm:text-lg">
                  {hero.subheading}
                </p>
              ) : null}

              {highlights.length > 0 ? (
                <ul className="space-y-1.5 pt-2">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-white/90">
                      <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-white/85">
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
            </div>

            {bannerUrl ? (
              <div className="lg:col-span-5">
                <img
                  src={bannerUrl}
                  alt={event.name}
                  className="w-full rounded-xl border border-white/15 object-cover shadow-xs max-h-72"
                />
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Content + Registration Sidebar */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-10">
            {sections.map((section) => (
              <SectionRenderer
                key={section.id}
                section={section}
                accentColor={accentColor}
              />
            ))}

            {gallery.length > 0 ? (
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900">Event Gallery</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gallery.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Event photo ${idx + 1}`}
                      className="h-32 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {event.promoVideoUrl ? (
              <section className="space-y-2">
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
              </section>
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
