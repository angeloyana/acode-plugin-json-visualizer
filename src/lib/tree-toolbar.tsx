import type { Wunderbaum } from 'wunderbaum';
import type { JSONTreeNode } from '../types/json';
import { Icon } from './icon';
import { WunderbaumNode } from '../types/wunderbaum';

export function attachTreeToolbar(tree: Wunderbaum, toolbar: HTMLElement) {
  const input = (
    <input
      type="search"
      placeholder="Search keys and values..."
      aria-label="Search keys and values"
    />
  ) as HTMLInputElement;

  const clear = (
    <button type="button" className="json-tree-clear" aria-label="Clear search" hidden>
      <Icon name="clear" />
    </button>
  );

  const toggle = (<button type="button" className="json-tree-toggle" />) as HTMLButtonElement;

  toolbar.append(
    <div className="json-tree-search">
      {input}
      {clear}
    </div>,
    toggle
  );

  let timer: number | undefined;
  let beforeSearch: Set<WunderbaumNode> | undefined;
  const matchPaths = new Set<WunderbaumNode>();
  let expand = true;

  const isBranch = (node: WunderbaumNode) =>
    node.isExpandable() && (node.isMatched() || Boolean(node.subMatchCount));

  function updateToggle() {
    let canCollapse = false;
    expand =
      tree.visit((node) => {
        if (!isBranch(node)) return;
        if (!node.isExpanded()) return false;
        if (!matchPaths.has(node)) canCollapse = true;
      }) === false;

    const label = expand ? 'Expand all' : 'Collapse all';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.disabled = !expand && !canCollapse;
    toggle.replaceChildren(<Icon name={expand ? 'expandAll' : 'collapseAll'} />);
  }

  tree.setOption('expand', updateToggle);
  updateToggle();

  toggle.onclick = () => {
    tree.runWithDeferredUpdate(() => {
      tree.visit((node) => {
        if (isBranch(node)) {
          void node.setExpanded(expand || matchPaths.has(node), { noEvents: true });
        }
      });
    });
    updateToggle();
  };

  function applySearch(query: string) {
    matchPaths.clear();
    if (!query && !beforeSearch) return;

    tree.runWithDeferredUpdate(() => {
      if (!query) {
        tree.clearFilter();
        tree.visit((node) => {
          if (node.isExpandable()) {
            void node.setExpanded(beforeSearch!.has(node), { noEvents: true });
          }
        });
        beforeSearch = undefined;
        return;
      }

      if (!beforeSearch) {
        const expanded = new Set<WunderbaumNode>();
        tree.visit((node) => {
          if (node.isExpandable() && node.isExpanded()) expanded.add(node);
        });
        beforeSearch = expanded;
      }

      const matches = new Set<WunderbaumNode>();
      tree.filterNodes(
        (node) => {
          const { path, value } = node.data as Pick<JSONTreeNode, 'path' | 'value'>;
          const scalar = value === null || typeof value !== 'object';
          if (
            (path === undefined || !node.title.toLowerCase().includes(query)) &&
            !(scalar && String(value).toLowerCase().includes(query))
          ) {
            return false;
          }
          if (node.isExpandable()) matches.add(node);
          node.visitParents((parent) => {
            if (parent === tree.root || matchPaths.has(parent)) return false;
            matchPaths.add(parent);
          });
          return true;
        },
        { mode: 'hide', matchBranch: true, noData: 'No matches found' }
      );
      for (const node of matchPaths) {
        void node.setExpanded(true, { noEvents: true });
      }
      for (const node of matches) {
        void node.setExpanded(true, { noEvents: true });
      }
    });
    updateToggle();
  }

  input.oninput = () => {
    window.clearTimeout(timer);
    clear.hidden = !input.value;
    const query = input.value.trim().toLowerCase();
    if (query) {
      timer = window.setTimeout(() => applySearch(query), 250);
    } else {
      applySearch('');
    }
  };

  clear.onclick = () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.focus();
  };

  return () => {
    window.clearTimeout(timer);
    toolbar.remove();
  };
}
