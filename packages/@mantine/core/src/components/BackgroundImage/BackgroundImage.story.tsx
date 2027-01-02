import { BackgroundImage } from './BackgroundImage';

export default { title: 'BackgroundImage' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <BackgroundImage
        w={400}
        h={200}
        src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-8.png"
      >
        Content
      </BackgroundImage>
    </div>
  );
}
