import { describe, it, expect } from 'vitest';
import { buildRegistrationSchema } from '../src/validations/registration.schema.js';
import { calculateSeatAvailability } from '../src/services/registration.service.js';
import { formatParticipantsCsv } from '../src/lib/csv.js';

describe('Dynamic Registration Form Validation', () => {
  const schema = buildRegistrationSchema([
    { id: 'full_name', label: 'Full Name', type: 'short_text', required: true, validation: { minLength: 2 } },
    { id: 'email', label: 'Email', type: 'email', required: true },
    { id: 'phone', label: 'Phone', type: 'phone', required: true },
    { id: 'age', label: 'Age', type: 'number', required: false, validation: { min: 16, max: 99 } },
  ]);

  it('accepts valid participant responses', () => {
    const res = schema.safeParse({
      full_name: 'Aarav Sharma',
      email: 'aarav@example.in',
      phone: '+91 98765 43210',
      age: 22,
    });
    expect(res.success).toBe(true);
  });

  it('rejects invalid email and out-of-range number', () => {
    const res = schema.safeParse({
      full_name: 'Aarav',
      email: 'not-an-email',
      phone: '+91 98765 43210',
      age: 12,
    });
    expect(res.success).toBe(false);
  });
});

describe('Seat Availability Calculation', () => {
  it('caps category remaining seats by overall event remaining seats', () => {
    const result = calculateSeatAvailability({
      maxRegistrations: 10,
      _count: { registrations: 8 },
      ticketCategories: [
        { id: 't1', name: 'General', capacity: 8, _count: { registrations: 5 } },
        { id: 't2', name: 'VIP', capacity: 5, _count: { registrations: 3 } },
      ],
    });
    expect(result.overallRemaining).toBe(2);
    expect(result.categories[0].remaining).toBe(2);
    expect(result.categories[1].remaining).toBe(2);
  });
});

describe('CSV Export Formatting', () => {
  it('escapes commas and quotes cleanly per RFC-4180', () => {
    const csv = formatParticipantsCsv(
      [{ id: 'company', label: 'Company' }],
      [
        {
          registrationCode: 'EC-2027-001',
          participantName: 'Meera, Nair',
          participantEmail: 'meera@example.in',
          participantPhone: '+91 97400 22334',
          ticketCategory: { name: 'General' },
          createdAt: '2027-01-10T10:00:00.000Z',
          responses: { company: 'Acme "AI" Labs' },
        },
      ]
    );
    expect(csv).toContain('"Meera, Nair"');
    expect(csv).toContain('"Acme ""AI"" Labs"');
  });
});
