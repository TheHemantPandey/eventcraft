import { z } from 'zod';

export function buildRegistrationSchema(formSchema) {
  const shape = {};
  const fields = Array.isArray(formSchema) ? formSchema : [];

  for (const field of fields) {
    const label = field.label || field.id;
    const rules = field.validation || {};
    let validator;

    switch (field.type) {
      case 'email':
        validator = z.string().trim().email(`Enter a valid ${label.toLowerCase()}`).toLowerCase();
        break;

      case 'phone':
        validator = z
          .string()
          .trim()
          .regex(
            /^[+\d][\d\s()-]{8,19}$/,
            `Enter a valid ${label.toLowerCase()} (at least 10 digits, e.g. +91 98765 43210)`
          );
        break;

      case 'number': {
        let num = z.coerce.number({ invalid_type_error: `${label} must be a number` });
        if (rules.min !== undefined && rules.min !== '') num = num.min(Number(rules.min));
        if (rules.max !== undefined && rules.max !== '') num = num.max(Number(rules.max));
        validator = field.required
          ? num
          : z.union([z.literal(''), num]).optional();
        shape[field.id] = validator;
        continue;
      }

      case 'checkbox':
        validator = field.required
          ? z.array(z.string()).min(1, `Select at least one option for ${label}`)
          : z.array(z.string()).optional().default([]);
        shape[field.id] = validator;
        continue;

      default: {
        let str = z.string().trim();
        if (field.required) {
          str = str.min(1, `${label} is required`);
        }
        if (rules.minLength) {
          str = str.min(Number(rules.minLength), `${label} must be at least ${rules.minLength} characters`);
        }
        if (rules.maxLength) {
          str = str.max(Number(rules.maxLength), `${label} must be at most ${rules.maxLength} characters`);
        }
        validator = field.required ? str : str.optional().or(z.literal(''));
        shape[field.id] = validator;
        continue;
      }
    }

    if (!field.required) {
      validator = validator.optional().or(z.literal(''));
    }
    shape[field.id] = validator;
  }

  return z.object(shape);
}
