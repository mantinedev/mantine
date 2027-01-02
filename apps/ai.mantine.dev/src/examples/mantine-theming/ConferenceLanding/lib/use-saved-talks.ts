import { useLocalStorage } from '@mantine/hooks';

export function useSavedTalks() {
  const [saved, setSaved] = useLocalStorage<string[]>({
    key: 'northbound-my-schedule',
    defaultValue: [],
  });

  const toggle = (id: string) =>
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  return { saved, toggle };
}
