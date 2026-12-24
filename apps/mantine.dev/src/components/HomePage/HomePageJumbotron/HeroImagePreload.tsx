import darkImg from './images/dark-collage.webp';
import lightImg from './images/light-collage.webp';

const preloadScript = `(() => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.fetchPriority = 'high';
  link.media = '(min-width: 75em)';
  link.href = document.documentElement.dataset.mantineColorScheme === 'dark' ? '${darkImg.src}' : '${lightImg.src}';
  document.head.appendChild(link);
})();`;

export function HeroImagePreload() {
  return <script dangerouslySetInnerHTML={{ __html: preloadScript }} />;
}
