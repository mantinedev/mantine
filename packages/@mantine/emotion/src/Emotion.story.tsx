import { MantineEmotionProvider, useEmotionCache } from './MantineEmotionProvider';

export default { title: 'Emotion' };

function CacheConsumer() {
  const cache = useEmotionCache();
  console.log(cache);
  return <div>Cache consumer</div>;
}

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <MantineEmotionProvider>
        <CacheConsumer />
      </MantineEmotionProvider>
    </div>
  );
}
