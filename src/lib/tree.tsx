import { Wunderbaum } from 'wunderbaum';
import { Icon } from './icon';
import { getSettings } from './settings';
import { attachTreeToolbar } from './tree-toolbar';
import type { JSONTreeNode, JSONValue } from '../types/json';

const { clipboard } = cordova.plugins;
const select = acode.require('select');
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

function copyText(text: string) {
  const onCopy = () => toast(strings['copied to clipboard']);
  clipboard.copy(text, onCopy);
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
  const source =
    json !== null && typeof json === 'object' ? treeNodes(json) : [{ title: '', value: json }];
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
      title.replaceChildren();
      if (path !== undefined) {
        title.append(node.title, <span className="colon">:</span>);
      }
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
            aria-label="Options"
            onclick={(event) => {
              event.stopPropagation();
              void showCopyOptions(value, path);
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

async function showCopyOptions(value: JSONValue, path?: string) {
  const pickedOption = await select(
    'Options',
    path === undefined
      ? [['value', 'Copy value']]
      : [
          ['path', 'Copy path'],
          ['value', 'Copy value'],
        ]
  );

  if (pickedOption === 'path' && path !== undefined) {
    copyText(path);
  } else if (pickedOption === 'value') {
    if (value !== null && typeof value === 'object') {
      const settings = getSettings();
      const indent = Array.isArray(value) ? settings.copyArrayIndent : settings.copyObjectIndent;
      copyText(JSON.stringify(value, null, indent));
    } else {
      copyText(String(value));
    }
  }
}

export function destroyTree() {
  removeToolbar?.();
  removeToolbar = undefined;
  tree?.destroy();
  tree = undefined;
}
