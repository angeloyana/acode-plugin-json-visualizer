import './lib/jsx';
import plugin from '../plugin.json';
import style from './style.css' with { type: 'text' };
import treeStyle from 'wunderbaum/dist/wunderbaum.css' with { type: 'text' };
import { registerCommand, removeCommand } from './lib/commands';
import { registerSelectionMenu } from './lib/selection-menu';
import { getSettingsList, onSettingsChange } from './lib/settings';
import { destroyTree, visualizeJSON } from './lib/tree';
import type { JSONValue } from './types/json';

if (window.acode) {
  let page: Acode.WCPage;
  let stylesheet: HTMLElement | undefined;
  const visualize = (json: JSONValue) => visualizeJSON(page, json);

  acode.setPluginInit(
    plugin.id,
    async (_baseUrl, pluginPage) => {
      page = pluginPage;
      page.settitle('JSON Visualizer');
      page.id = 'json-visualizer';
      stylesheet = document.head.appendChild(tag('style', { textContent: treeStyle + style }));

      registerCommand(visualize);
      registerSelectionMenu(visualize);
    },
    {
      list: getSettingsList(),
      cb: onSettingsChange,
    }
  );

  acode.setPluginUnmount(plugin.id, () => {
    destroyTree();
    stylesheet?.remove();
    removeCommand();
  });
}
