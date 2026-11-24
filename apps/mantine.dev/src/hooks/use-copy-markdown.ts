import { useState } from 'react';
import { useTimeout } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';

async function loadMarkdown(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to load page markdown');
  }

  return response.text();
}

export function useCopyMarkdown(url: string) {
  const [copied, setCopied] = useState(false);
  const resetCopied = useTimeout(() => setCopied(false), 2000);

  const copy = async () => {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const text = loadMarkdown(url).then((value) => new Blob([value], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })]);
      } else {
        await navigator.clipboard.writeText(await loadMarkdown(url));
      }
      setCopied(true);
      resetCopied.clear();
      resetCopied.start();
    } catch {
      setCopied(false);
      notifications.show({
        title: 'Failed to copy',
        message: 'Unable to copy page markdown. Please try again.',
        color: 'red',
      });
    }
  };

  return { copy, copied };
}
