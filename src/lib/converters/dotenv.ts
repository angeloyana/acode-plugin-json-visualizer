import type { JSONValue } from '../../types/json';
import { ConversionError } from '../errors';

const variableName = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function supports(value: JSONValue): value is Record<string, JSONValue> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function formatValue(value: JSONValue): string {
  if (value !== null && typeof value === 'object') {
    throw new ConversionError('.env values must be scalars');
  }
  const text = Object.is(value, -0) ? '-0' : String(value);
  if (/[\0\r\uD800-\uDFFF]/u.test(text))
    throw new ConversionError('Unsupported character in .env value');
  if (/^[\w./:@%+,=-]*$/.test(text)) return text;
  if (!text.includes("'")) return `'${text}'`;
  if (!text.includes('"') && !/\\[nr]/.test(text)) return `"${text}"`;
  if (!text.includes('`')) return `\`${text}\``;
  throw new ConversionError('Could not quote the .env value without changing it');
}

export function stringify(value: JSONValue): string {
  if (!supports(value)) throw new ConversionError('.env requires an object');

  let output = '';
  for (const [key, field] of Object.entries(value)) {
    if (!variableName.test(key)) throw new ConversionError('Invalid .env variable name');
    output += `${key}=${formatValue(field)}\n`;
  }
  return output;
}
