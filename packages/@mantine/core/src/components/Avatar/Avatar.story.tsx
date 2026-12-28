import { Avatar } from './Avatar';

export default { title: 'Avatar' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Avatar>AN</Avatar>
      <Avatar src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-7.png">
        AN
      </Avatar>
    </div>
  );
}
