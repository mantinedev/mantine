import { AspectRatio } from './AspectRatio';

export default { title: 'AspectRatio' };

const WithProps = AspectRatio.withProps({ ratio: 112 / 9 });

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <WithProps>
        <img
          src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-8.png"
          alt="img"
        />
      </WithProps>
    </div>
  );
}
