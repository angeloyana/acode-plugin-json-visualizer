import JSON5 from 'json5';
import type { JSONValue } from '../types/json';

export function registerSelectionMenu(visualize: (json: JSONValue) => void) {
  const exec = () => {
    const editor = editorManager.editor;
    if (!editor) return;

    try {
      let selectedText;
      if (editorManager.isCodeMirror) {
        const { doc, selection } = editor.state;
        const range = selection?.main;
        selectedText = range && doc.sliceString?.(range.from, range.to);
      } else {
        selectedText = editor.getSelectedText?.();
      }
      visualize(JSON5.parse<JSONValue>(selectedText ?? ''));
    } catch (err) {
      console.error(err);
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
