'use client';

import { X, ExternalLink, Ticket, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export function ParticipantModal({ participant, formSchema, onClose }) {
  if (!participant) return null;

  const fields = Array.isArray(formSchema) ? formSchema : [];
  const responses =
    participant.responses && typeof participant.responses === 'object'
      ? participant.responses
      : {};

  function renderValue(val) {
    if (val === null || val === undefined || val === '') {
      return <span className="text-slate-400">—</span>;
    }
    if (Array.isArray(val)) {
      return val.length > 0 ? val.join(', ') : <span className="text-slate-400">—</span>;
    }
    const str = String(val);
    if (str.startsWith('http://') || str.startsWith('https://')) {
      return (
        <a
          href={str}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[#EA580C] hover:underline break-all"
        >
          View Attachment <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      );
    }
    return str;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <p className="font-mono text-xs text-slate-500">{participant.registrationCode}</p>
            <h3 className="text-lg font-bold text-slate-900">
              {participant.participantName}
            </h3>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
            <Badge variant="accent" className="gap-1">
              <Ticket className="h-3 w-3" />
              {participant.ticketCategory?.name}
            </Badge>
            <span className="inline-flex items-center gap-1 font-mono text-slate-600">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(participant.createdAt)}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {fields.map((f) => (
              <div key={f.id} className="py-2.5 flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <span className="text-xs font-medium text-slate-500">{f.label}</span>
                <span className="text-sm text-slate-900 sm:text-right break-words">
                  {renderValue(responses[f.id])}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-3 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
