import { useEffect, useRef, useState } from 'react';
import { Demo, type MantineDemo } from '@mantinex/demo';

export function DataGridFeatureDemo({ data }: { data: MantineDemo }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={mounted ? undefined : { minHeight: 360 }}>
      {mounted && <Demo data={data} demoProps={{ defaultExpanded: false }} />}
    </div>
  );
}
