import type * as TablerIcons from '@tabler/icons-react';

export type IconStyle = 'outline' | 'filled';
export type IconValue = { name: string; style: IconStyle };
export type IconModule = typeof TablerIcons;
export type IconComponent = React.ComponentType<{
  size?: number;
  stroke?: number;
  'aria-hidden'?: boolean;
}>;

export function iconNames(icons: IconModule, style: IconStyle, search: string): string[] {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const names = Object.keys(icons)
    .filter((name) => name.startsWith('Icon') && name.endsWith('Filled') === (style === 'filled'))
    .map((name) => (style === 'filled' ? name.slice(4, -6) : name.slice(4)));

  return names
    .filter((name) => {
      const label = name.replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase();
      return words.every((word) => label.includes(word));
    })
    .sort((a, b) => {
      const query = words.join(' ');
      const aStarts = a
        .replace(/([a-z\d])([A-Z])/g, '$1 $2')
        .toLowerCase()
        .startsWith(query);
      const bStarts = b
        .replace(/([a-z\d])([A-Z])/g, '$1 $2')
        .toLowerCase()
        .startsWith(query);
      return Number(bStarts) - Number(aStarts) || a.localeCompare(b);
    });
}

export function iconLabel(name: string): string {
  return name.replace(/([a-z\d])([A-Z])/g, '$1 $2');
}

export function iconExport(value: IconValue): string {
  return `Icon${value.name}${value.style === 'filled' ? 'Filled' : ''}`;
}

export function getIcon(icons: IconModule | null, value: IconValue): IconComponent | null {
  return icons
    ? (icons as unknown as Record<string, IconComponent>)[iconExport(value)] || null
    : null;
}
