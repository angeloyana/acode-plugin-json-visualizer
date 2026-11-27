import type { JSONValue } from '../../types/json';
import { ConversionError } from '../errors';

export function supports(value: JSONValue): value is JSONValue[] {
  return Array.isArray(value);
}

function csvField(value: JSONValue): string {
  if (value === null) return '""';
  if (typeof value === 'object') throw new ConversionError('CSV fields must be scalar values');
  // Spreadsheet apps can evaluate these text fields as formulas even when quoted.
  if (typeof value === 'string' && /^[=+@＝＋－＠-]/.test(value.trimStart())) {
    throw new ConversionError('CSV fields cannot start with a spreadsheet formula character');
  }

  const text = Object.is(value, -0) ? '-0' : String(value);
  return text === '' || /[,;"\t\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function stringify(value: JSONValue): string {
  if (!supports(value)) throw new ConversionError('CSV requires an array of records');

  const columns = new Set<string>();
  const rows = value.map((record) => {
    if (record === null || typeof record !== 'object' || Array.isArray(record)) {
      throw new ConversionError('CSV rows must be objects');
    }

    const cells = new Map<string, string>();
    for (const [key, field] of Object.entries(record)) {
      columns.add(key);
      cells.set(key, csvField(field));
    }
    return cells;
  });

  const headers = [...columns];
  if (headers.length === 0) throw new ConversionError('CSV requires at least one column');

  return [
    headers.map(csvField).join(','),
    ...rows.map((row) => headers.map((key) => row.get(key) ?? '""').join(',')),
  ].join('\r\n');
}
