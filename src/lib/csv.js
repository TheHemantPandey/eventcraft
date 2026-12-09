export function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const raw = Array.isArray(value) ? value.join('; ') : String(value);
  const safe = raw.replace(/\r?\n/g, ' ');
  if (safe.includes(',') || safe.includes('"')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatParticipantsCsv(formSchema, registrations) {
  const fields = Array.isArray(formSchema) ? formSchema : [];
  const extraFields = fields.filter(
    (f) => !['full_name', 'email', 'phone'].includes(f.id)
  );

  const headers = [
    'Registration ID',
    'Full Name',
    'Email',
    'Phone',
    'Ticket Tier',
    'Registered At',
    ...extraFields.map((f) => f.label || f.id),
  ];

  const rows = (registrations || []).map((reg) => {
    const responses = reg.responses && typeof reg.responses === 'object' ? reg.responses : {};
    const base = [
      reg.registrationCode,
      reg.participantName,
      reg.participantEmail,
      reg.participantPhone,
      reg.ticketCategory?.name || '',
      new Date(reg.createdAt).toISOString(),
    ];
    const extras = extraFields.map((f) => responses[f.id] ?? '');
    return [...base, ...extras].map(escapeCsvValue).join(',');
  });

  return [headers.map(escapeCsvValue).join(','), ...rows].join('\r\n');
}
