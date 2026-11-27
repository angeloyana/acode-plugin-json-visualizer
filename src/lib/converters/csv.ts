import Papa from 'papaparse';
import type { JSONValue } from '../../types/json';
import { ConversionError } from '../errors';

export function supports(value: JSONValue): value is JSONValue[] {
  return Array.isArray(value);
}

function validateField(value: JSONValue): void {
  if (value !== null && typeof value === 'object') {
    throw new ConversionError('CSV fields must be scalar values');
  }
  // Spreadsheet apps can evaluate these text fields as formulas even when quoted.
  if (typeof value === 'string' && /^[=+@＝＋－＠-]/.test(value.trimStart())) {
    throw new ConversionError('CSV fields cannot start with a spreadsheet formula character');
  }
}

export function stringify(value: JSONValue): string {
  if (!supports(value)) throw new ConversionError('CSV requires an array of records');

  const columns = new Set<string>();
  const rows = value.map((record) => {
    if (record === null || typeof record !== 'object' || Array.isArray(record)) {
      throw new ConversionError('CSV rows must be objects');
    }

    for (const [key, field] of Object.entries(record)) {
      columns.add(key);
      validateField(field);
    }
    return record;
  });

  const headers = [...columns];
  if (headers.length === 0) throw new ConversionError('CSV requires at least one column');
  headers.forEach(validateField);

  return Papa.unparse({
    fields: headers,
    data: rows.map((row) =>
      headers.map((key) => (Object.prototype.hasOwnProperty.call(row, key) ? row[key] : null))
    ),
  });
}
