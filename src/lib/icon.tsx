const paths = {
  chevronRight:
    'M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z',
  more: 'M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  expandAll: 'M4 8h16M12 6V1m-3 3 3-3 3 3M4 16h16m-8 2v5m-3-3 3 3 3-3',
  collapseAll: 'M4 12h16m-8-3V2m-3 4 3 3 3-3m-3 9v7m-3-4 3-3 3 3',
  clear: 'm6 6 12 12M18 6 6 18',
};

export function Icon({ name }: { name: keyof typeof paths }) {
  const filled = name === 'chevronRight' || name === 'more';
  return (
    <svg
      viewBox={filled ? '0 0 16 16' : '0 0 24 24'}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? undefined : 'currentColor'}
      stroke-width={filled ? undefined : '1.5'}
      stroke-linecap={filled ? undefined : 'round'}
      stroke-linejoin={filled ? undefined : 'round'}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
