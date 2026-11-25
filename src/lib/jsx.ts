export function jsx<Props extends HTMLElementAttributes>(
  name: string | ((props: Props) => HTMLElement),
  props: Props | null,
  ...children: (HTMLElement | string)[]
): HTMLElement {
  const element =
    typeof name === 'function' ? name(props ?? ({} as Props)) : tag(name, props ?? {});
  element.append(...children);
  return element;
}

globalThis.jsx = jsx;
