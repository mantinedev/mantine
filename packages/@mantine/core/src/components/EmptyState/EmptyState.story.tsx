import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { EmptyState } from './EmptyState';

export default { title: 'EmptyState' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 500, margin: 'auto' }}>
      <EmptyState
        icon={<MagnifyingGlassIcon />}
        title="No results found"
        description="Try adjusting your search or filters to find what you are looking for."
      />
    </div>
  );
}
