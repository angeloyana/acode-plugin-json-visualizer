import type { JSONValue } from '../../types/json';

export { stringify } from 'yaml';

export function supports(_value: JSONValue): boolean {
  return true;
}
