import type { JSONValue } from '../../types/json';

export function supports(_value: JSONValue): boolean {
  return true;
}

export function stringify(value: JSONValue): string {
  if (value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return 'float("nan")';
    if (value === Infinity) return 'float("inf")';
    if (value === -Infinity) return 'float("-inf")';
    return Object.is(value, -0) ? '-0.0' : String(value);
  }
  if (Array.isArray(value)) return `[${value.map(stringify).join(', ')}]`;

  const fields = Object.entries(value).map(
    ([key, field]) => `${JSON.stringify(key)}: ${stringify(field)}`
  );
  return `{${fields.join(', ')}}`;
}
