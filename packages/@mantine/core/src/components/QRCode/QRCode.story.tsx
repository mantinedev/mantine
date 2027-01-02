import { QRCode } from './QRCode';

export default { title: 'QRCode' };

export function Usage() {
  return (
    <div style={{ padding: 40, display: 'flex', gap: 20 }}>
      <QRCode value="https://mantine.dev" />
      <div style={{ width: 160, height: 160 }}>
        <QRCode value="https://mantine.dev" unstyled />
      </div>
    </div>
  );
}
