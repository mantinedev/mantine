import { InfoIcon } from '@phosphor-icons/react';
import { Blockquote } from './Blockquote';

export default { title: 'Blockquote' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 820 }}>
      <Blockquote icon={<InfoIcon />} cite="– Fred Brooks, The Mythical Man-Month">
        <p>
          The programmer, like the poet, works only slightly removed from pure thought-stuff. He
          builds his castles in the air, from air, creating by exertion of the imagination.
        </p>

        <p>
          Few media of creation are so flexible, so easy to polish and rework, so readily capable of
          realizing grand conceptual structures.
        </p>
      </Blockquote>
    </div>
  );
}
