/**
 * Input sanitization helpers for Indian business identifiers & phone numbers.
 */

export const sanitizeMobile = (value: string): string =>
  value.replace(/\D/g, '').slice(0, 10);

export const sanitizePan = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

export const sanitizeGstin = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);

export const sanitizePin = (value: string): string =>
  value.replace(/\D/g, '').slice(0, 6);
