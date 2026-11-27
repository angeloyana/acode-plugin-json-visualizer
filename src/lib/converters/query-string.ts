import type { JSONValue } from '../../types/json';
import { ConversionError } from '../errors';

const loneSurrogate = /[\uD800-\uDFFF]/u;

export function supports(value: JSONValue): value is Record<string, JSONValue> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function stringify(value: JSONValue): string {
  if (!supports(value)) throw new ConversionError('URL query strings require an object');

  const params = new URLSearchParams();
  for (const [key, field] of Object.entries(value)) {
    if (field !== null && typeof field === 'object') {
      throw new ConversionError('URL query string values must be scalars');
    }
    const text = Object.is(field, -0) ? '-0' : String(field);
    if (loneSurrogate.test(key) || loneSurrogate.test(text)) {
      throw new ConversionError('URL query strings require valid Unicode');
    }
    params.append(key, text);
  }
  return params.toString();
}
