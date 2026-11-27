import { Wunderbaum } from 'wunderbaum';
import { convertJson, getConversionFormats } from './converter';
import { ConversionError } from './errors';
import { Icon } from './icon';
import { getSettings } from './settings';
import { attachTreeToolbar } from './tree-toolbar';
import { copyText } from './utils';
import type { JSONTreeNode, JSONValue } from '../types/json';
import {
  defaultTargetLanguages,
  InputData,
  isLanguageName,
  jsonInputForTargetLanguage,
  quicktype,
} from 'quicktype-core';

const select = acode.require('select');
const prompt = acode.require('prompt');

let tree: Wunderbaum | undefined;
let removeToolbar: (() => void) | undefined;

const urlValuePattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/;

function treeNodes(
  container: JSONValue[] | Record<string, JSONValue>,
  parentPath = ''
): JSONTreeNode[] {
  const isArray = Array.isArray(container);
  return Object.entries(container).map(([key, value]: [string, JSONValue]) => {
    const path = parentPath + `[${isArray ? key : JSON.stringify(key)}]`;
    return {
      title: isArray ? `[${key}]` : key,
      value,
      path,
      children: value !== null && typeof value === 'object' ? treeNodes(value, path) : undefined,
    };
  });
}

function renderStringValue(value: string) {
  const { urlColor, stringColor } = getSettings();
  const label = `"${value}"`;
  if (!urlValuePattern.test(value)) {
    return (
      <span className="json-tree-value" style={{ color: stringColor }}>
        {label}
      </span>
    );
  }

  const link = tag('a', { className: 'json-tree-value', style: { color: urlColor } });
  link.textContent = label;
  link.setAttribute('href', value);
  return link;
}

function getValueColor(value: Exclude<JSONValue, string>) {
  const settings = getSettings();
  if (value instanceof Array) return settings.arrayColor;
  if (value instanceof Object) return settings.objectColor;
  if (typeof value === 'number') return settings.numberColor;
  if (value === true) return settings.trueColor;
  if (value === false) return settings.falseColor;
  if (value === null) return settings.nullColor;
}

export function visualizeJSON(page: Acode.WCPage, json: JSONValue) {
  const children = json !== null && typeof json === 'object' ? treeNodes(json) : [];
  const source = [
    {
      title: 'Root',
      value: json,
      children: children.length ? children : undefined,
      expanded: children.length > 0,
    },
  ];
  const element = tag('div', { className: 'json-tree' });
  const toolbar = <div className="json-tree-toolbar" />;
  const expander = (
    <i className="wb-expander" aria-hidden="true">
      <Icon name="chevronRight" />
    </i>
  ).outerHTML;

  destroyTree();
  page.innerHTML = '';
  page.appendBody(
    <div className="json-tree-content">
      {toolbar}
      {element}
    </div>
  );
  page.show();

  tree = new Wunderbaum({
    element,
    source,
    rowHeightPx: 34,
    icon: false,
    iconMap: {
      ...Wunderbaum.iconMaps.bootstrap,
      expanderCollapsed: expander,
      expanderExpanded: expander,
    },
    emptyChildListExpandable: true,
    scrollIntoViewOnExpandClick: false,
    click: ({ event, node, info }) => {
      if (event.target instanceof HTMLAnchorElement) return false;
      if (node?.isExpandable() && info.region !== 'expander') {
        void node.setExpanded(!node.isExpanded());
      }
    },
    keydown: ({ event }) => {
      if (event.target instanceof HTMLAnchorElement) return false;
    },
    dblclick: () => false,
    render: ({ node, nodeElem, isNew }) => {
      const { path, value } = node.data as Pick<JSONTreeNode, 'path' | 'value'>;
      const title = nodeElem.querySelector('.wb-title')!;
      title.replaceChildren(node.title, <span className="colon">:</span>);
      if (typeof value === 'string') {
        title.append(renderStringValue(value));
      } else {
        let label;
        if (Array.isArray(value)) {
          label = `Array (${value.length})`;
        } else if (value !== null && typeof value === 'object') {
          label = `Object (${Object.keys(value).length})`;
        } else {
          label = String(value);
        }
        title.append(<span style={{ color: getValueColor(value) }}>{label}</span>);
      }

      if (isNew) {
        nodeElem.append(
          <button
            className="json-tree-options"
            type="button"
            aria-label={path === undefined ? 'Root options' : 'Options'}
            onclick={(event) => {
              event.stopPropagation();
              void showActions(value, path);
            }}
          >
            <Icon name="more" />
          </button>
        );
      }
    },
  });
  removeToolbar = attachTreeToolbar(tree, toolbar);
}

async function showActions(value: JSONValue, path?: string) {
  const options = [
    ['copy-value', 'Copy value'],
    ['copy-as', 'Copy as'],
    ['copy-type', 'Copy type'],
  ];
  if (path) {
    options.unshift(['copy-path', 'Copy path']);
  }

  const choice = await select('Options', options);

  switch (choice) {
    case 'copy-path':
      copyText(path!);
      break;

    case 'copy-as':
      const formats = getConversionFormats(value);
      const copyAsOptions = formats.map((format) => [format.id, `Copy as ${format.label}`]);
      const pickedFormat = await select('Copy As', copyAsOptions);

      const format = formats.find((f) => f.id === pickedFormat);
      if (!format) return;
      try {
        copyText(convertJson(value, format.id));
      } catch (err) {
        console.error(err);
        toast(err instanceof ConversionError ? err.message : `Could not copy as ${format.label}`);
      }
      break;

    case 'copy-type':
      const pickedModelType = await select(
        'Copy Type',
        defaultTargetLanguages.map(({ displayName, name }) => [name, displayName])
      );
      if (!isLanguageName(pickedModelType)) return;
      const typeName = await prompt('Type Name', '', 'text', {
        placeholder: 'e.g. Person',
        required: true,
      });
      if (typeName === null) return;

      try {
        const jsonInput = jsonInputForTargetLanguage(pickedModelType);
        await jsonInput.addSource({
          name: typeName,
          samples: [JSON.stringify(value)],
        });

        const inputData = new InputData();
        inputData.addInput(jsonInput);

        const { lines } = await quicktype({
          inputData,
          lang: pickedModelType,
        });
        copyText(lines.join('\n'));
      } catch (err) {
        console.error(err);
        toast('Could not copy type');
      }
      break;

    case 'copy-value':
      if (value !== null && typeof value === 'object') {
        const settings = getSettings();
        const indent = Array.isArray(value) ? settings.copyArrayIndent : settings.copyObjectIndent;
        copyText(JSON.stringify(value, null, indent));
      } else {
        copyText(String(value));
      }
      break;
  }
}

export function destroyTree() {
  removeToolbar?.();
  removeToolbar = undefined;
  tree?.destroy();
  tree = undefined;
}
