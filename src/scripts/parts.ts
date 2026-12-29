/** Gives a function that finds the element marked data-<name> within a root, and throws if there is none. */
export function partsOf(root: HTMLElement) {
  return <T extends Element = HTMLElement>(name: string, within: ParentNode = root): T => {
    const el = within.querySelector<T>(`[data-${name}]`);
    if (!el) throw new Error(`There is no [data-${name}] in ${root.className}`);
    return el;
  };
}
