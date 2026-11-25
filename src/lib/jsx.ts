export function jsx(
  name: keyof HTMLElementTagNameMap,
  props: HTMLElementAttributes | null,
  ...children: (HTMLElement | string)[]
): HTMLElement {
  const element = tag(name, props ?? {});
  element.append(...children);
  return element;
}

globalThis.jsx = jsx;
