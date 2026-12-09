'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function QrTicketCard({ registrationCode, eventName, participantName, ticketName }) {
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    let active = true;
    const payload = JSON.stringify({
      code: registrationCode,
      event: eventName,
      attendee: participantName,
      tier: ticketName,
    });
    QRCode.toDataURL(payload, { width: 220, margin: 2, color: { dark: '#0F172A' } })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [registrationCode, eventName, participantName, ticketName]);

  function handleDownload() {
    if (!qrUrl) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `ticket-${registrationCode}.png`;
    link.click();
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Entry QR Pass
      </p>
      {qrUrl ? (
        <img
          src={qrUrl}
          alt={`QR Ticket ${registrationCode}`}
          className="mx-auto h-44 w-44 rounded-lg border border-slate-200 bg-white p-2"
        />
      ) : (
        <div className="mx-auto h-44 w-44 animate-pulse rounded-lg bg-slate-200" />
      )}
      <div className="flex flex-wrap justify-center gap-2 pt-1 print:hidden">
        <Button type="button" variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
          <Download className="h-3.5 w-3.5" />
          Download QR PNG
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
          <Printer className="h-3.5 w-3.5" />
          Print Pass
        </Button>
      </div>
    </div>
  );
}
