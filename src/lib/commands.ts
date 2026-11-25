import JSON5 from 'json5';
import type { JSONValue } from '../types/json';

const fileBrowser = acode.require('fileBrowser');
const fs = acode.require('fs');
const prompt = acode.require('prompt');
const select = acode.require('select');
const commandName = 'JSON Visualizer';

export function registerCommand(visualize: (json: JSONValue) => void) {
  const exec = async () => {
    const sourceType = await select('Source', ['FILE', 'API']);
    let source;

    if (sourceType === 'FILE') {
      source = (await fileBrowser('file', 'JSON File', true)).url;
    } else {
      source = await prompt('API with JSON response', '', 'url', {
        match: /^(https?|file|content):\/\/.+/,
        placeholder: 'https://',
      });
    }

    try {
      if (!source) return;
      const rawJSON = await fs(source).readFile('utf-8');
      visualize(JSON5.parse<JSONValue>(rawJSON));
    } catch (err) {
      console.error(err);
      toast('Invalid source!');
    }
  };

  editorManager.editor?.commands.addCommand({ name: commandName, exec });
}

export function removeCommand() {
  editorManager.editor?.commands.removeCommand(commandName);
}
