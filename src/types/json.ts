export type JSONValue =
  null | boolean | number | string | JSONValue[] | { [key: string]: JSONValue };
export type JSONTreeNode = {
  title: string;
  value: JSONValue;
  path?: string;
  children?: JSONTreeNode[];
};
