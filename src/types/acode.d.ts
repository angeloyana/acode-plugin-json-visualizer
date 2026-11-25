declare const strings: Record<string, string>;

interface Cordova {
  plugins: {
    clipboard: {
      copy(text: string, onCopy: () => void): void;
    };
  };
}

declare namespace Acode {
  interface EditorLike {
    getSelectedText?(): string;
  }

  interface SelectionMenu {
    add(onclick: () => void, text: HTMLElement, mode: 'selected' | 'all'): void;
  }
}

declare module '*.css' {
  const css: string;
  export default css;
}
