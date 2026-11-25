import JSON5 from 'json5';
import type { JSONValue } from '../types/json';

export function registerSelectionMenu(visualize: (json: JSONValue) => void) {
  const exec = () => {
    const editor = editorManager.editor;
    if (!editor) return;

    try {
      visualize(JSON5.parse<JSONValue>(editor.getSelectedText()));
    } catch (err) {
      toast('Invalid json!');
    }
  };
  acode
    .require('selectionMenu')
    .add(
      exec,
      tag('span', { id: 'json-visualizer-selection-menu', className: 'file' }),
      'selected'
    );
}
