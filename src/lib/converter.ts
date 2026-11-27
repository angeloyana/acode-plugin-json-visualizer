import type { JSONValue } from '../types/json';
import { ConversionError } from './errors';
import * as csv from './converters/csv';
import * as dotenv from './converters/dotenv';
import * as python from './converters/python';
import * as queryString from './converters/query-string';
import * as toml from './converters/toml';
import * as yaml from './converters/yaml';

const formats = [
  { id: 'yaml', label: 'YAML', ...yaml },
  { id: 'toml', label: 'TOML', ...toml },
  { id: 'csv', label: 'CSV', ...csv },
  { id: 'query-string', label: 'URL query string', ...queryString },
  { id: 'dotenv', label: '.env', ...dotenv },
  { id: 'python', label: 'Python', ...python },
];

export function getConversionFormats(value: JSONValue) {
  return formats.filter(({ supports }) => supports(value));
}

export function convertJson(value: JSONValue, formatId: string): string {
  const format = formats.find(({ id }) => id === formatId);
  if (!format || !format.supports(value)) {
    throw new ConversionError(`Unsupported conversion format: ${formatId}`);
  }
  return format.stringify(value);
}
