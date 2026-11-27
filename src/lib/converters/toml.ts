import { stringify as stringifyToml } from 'smol-toml';
import { ConversionError } from '../errors';
import type { JSONValue } from '../../types/json';

const loneSurrogate = /[\uD800-\uDFFF]/u;

export function supports(value: JSONValue): boolean {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateTomlValue(value: JSONValue): void {
  // The serializer can omit null properties or replace invalid Unicode.
  if (value === null) throw new ConversionError('TOML cannot represent null values');
  // shortcut: smol-toml loses the sign of -0, allow it when the serializer preserves it.
  if (Object.is(value, -0))
    throw new ConversionError('The TOML serializer cannot preserve negative zero');
  if (typeof value === 'string' && loneSurrogate.test(value)) {
    throw new ConversionError('TOML strings must be valid Unicode');
  }
  if (typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (loneSurrogate.test(key)) throw new ConversionError('TOML keys must be valid Unicode');
      validateTomlValue(child);
    }
  }
}

export function stringify(value: JSONValue): string {
  validateTomlValue(value);
  return stringifyToml(value);
}
