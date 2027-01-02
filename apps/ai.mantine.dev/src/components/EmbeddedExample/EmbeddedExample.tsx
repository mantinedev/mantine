'use client';

import { useEffect, useState } from 'react';
import { EXAMPLES } from '@/examples';
import type { SkillId } from '@/skills-data';

const COLOR_SCHEME_KEY = 'mantine-color-scheme-value';

function adoptParentColorScheme() {
  try {
    if (window.parent === window || window.localStorage.getItem(COLOR_SCHEME_KEY)) {
      return false;
    }

    const parentScheme = window.parent.document.documentElement.getAttribute(
      'data-mantine-color-scheme'
    );

    if (parentScheme !== 'light' && parentScheme !== 'dark') {
      return false;
    }

    window.localStorage.setItem(COLOR_SCHEME_KEY, parentScheme);
    return true;
  } catch {
    return false;
  }
}

interface EmbeddedExampleProps {
  skill: string;
  example: string;
}

export function EmbeddedExample({ skill, example }: EmbeddedExampleProps) {
  const [ready, setReady] = useState(false);
  const item = EXAMPLES[skill as SkillId]?.find((entry) => entry.id === example);

  useEffect(() => {
    adoptParentColorScheme();
    setReady(true);
  }, []);

  if (!ready || !item) {
    return null;
  }

  return <item.component />;
}
