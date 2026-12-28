import { ImageCropper } from './ImageCropper';

export default { title: 'ImageCropper' };

const image = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=80';

export function Usage() {
  return (
    <div style={{ maxWidth: 400, padding: 40 }}>
      <ImageCropper src={image} crossOrigin="anonymous" withControls />
    </div>
  );
}
