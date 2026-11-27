import qs from 'qs';
import type { JSONValue } from '../../types/json';
import { ConversionError } from '../errors';

const loneSurrogate = /[\uD800-\uDFFF]/u;

export function supports(value: JSONValue): value is Record<string, JSONValue> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function stringify(value: JSONValue): string {
  if (!supports(value)) throw new ConversionError('URL query strings require an object');

  return qs.stringify(value, {
    filter(key, field: JSONValue) {
      // Check before qs replaces lone surrogates or omits empty containers.
      if (loneSurrogate.test(key) || (typeof field === 'string' && loneSurrogate.test(field))) {
        throw new ConversionError('URL query strings require valid Unicode');
      }
      return field;
    },
  });
}
