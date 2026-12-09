import { Mail, Phone, MapPin, Clock, HelpCircle, Award } from 'lucide-react';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function SectionRenderer({ section, accentColor = '#EA580C' }) {
  if (!section || !section.enabled) return null;
  const data = section.data || {};

  switch (section.type) {
    case 'about':
      return (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
            {data.content || 'Event details coming soon.'}
          </p>
        </section>
      );

    case 'schedule': {
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0) return null;
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-start sm:gap-5"
              >
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium"
                  style={{ color: accentColor }}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {item.time}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  {item.description ? (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'speakers': {
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0) return null;
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((sp, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4"
              >
                {sp.imageUrl || sp.avatarUrl ? (
                  <img
                    src={sp.imageUrl || sp.avatarUrl}
                    alt={sp.name}
                    className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-orange-50 font-heading text-sm font-bold text-[#EA580C]">
                    {getInitials(sp.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">{sp.name}</h3>
                  {sp.role ? (
                    <p className="text-xs font-medium" style={{ color: accentColor }}>
                      {sp.role}
                    </p>
                  ) : null}
                  {sp.bio ? (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{sp.bio}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'sponsors': {
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0) return null;
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((s, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                {s.logoUrl ? (
                  <img
                    src={s.logoUrl}
                    alt={s.name}
                    className="h-10 w-10 rounded-lg border border-slate-200 object-contain bg-white p-1"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Award className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  {s.tier ? <p className="text-xs text-slate-500">{s.tier}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'venue':
      return (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
            <p className="flex items-start gap-2 text-sm font-medium text-slate-900">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentColor }} />
              <span>{data.address || 'Venue details will be shared with registrants.'}</span>
            </p>
            {data.notes ? (
              <p className="pl-6 text-xs leading-relaxed text-slate-600">{data.notes}</p>
            ) : null}
          </div>
        </section>
      );

    case 'faqs': {
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0) return null;
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="space-y-2.5">
            {items.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="flex items-start gap-2 text-sm font-semibold text-slate-900">
                  <HelpCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: accentColor }}
                  />
                  <span>{faq.question}</span>
                </p>
                <p className="mt-1.5 pl-6 text-xs leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'contact':
      return (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-sm text-slate-700">
            {data.email ? (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{data.email}</span>
              </p>
            ) : null}
            {data.phone ? (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{data.phone}</span>
              </p>
            ) : null}
            {data.notes ? <p className="text-xs text-slate-600 pt-1">{data.notes}</p> : null}
          </div>
        </section>
      );

    default:
      return null;
  }
}
