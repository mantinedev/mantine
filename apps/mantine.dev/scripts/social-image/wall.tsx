import { ArrowRightIcon } from '@phosphor-icons/react';
import { createRoot } from 'react-dom/client';
import layout from './layout.json';
import './wall.css';

interface TileLayout {
  width: number;
  height: number;
}

const tiles: Record<string, TileLayout> = layout.tiles;

function Logo() {
  return (
    <svg className="mark" viewBox="0 0 163 163" xmlns="http://www.w3.org/2000/svg">
      <path
        fill="#fff"
        d="M162.162 81.5c0-45.011-36.301-81.5-81.08-81.5C36.301 0 0 36.489 0 81.5 0 126.51 36.301 163 81.081 163s81.081-36.49 81.081-81.5z"
      />
      <g fill="#0a0a0a">
        <path d="M65.983 43.049a6.234 6.234 0 00-.336 6.884 6.14 6.14 0 001.618 1.786c9.444 7.036 14.866 17.794 14.866 29.52 0 11.726-5.422 22.484-14.866 29.52a6.142 6.142 0 00-1.616 1.786 6.211 6.211 0 00-.694 4.693c.197.79.546 1.533 1.028 2.186a6.154 6.154 0 008.634 1.284 50.112 50.112 0 007.947-7.39h17.493c3.406 0 6.174-2.772 6.174-6.194s-2.762-6.194-6.174-6.194h-9.655a49.166 49.166 0 004.071-19.69 49.166 49.166 0 00-4.07-19.692h9.66c3.406 0 6.173-2.771 6.173-6.194 0-3.422-2.762-6.193-6.173-6.193H82.574a50.11 50.11 0 00-7.952-7.397 6.149 6.149 0 00-4.578-1.153 6.189 6.189 0 00-4.055 2.438h-.006z" />
        <path d="M56.236 79.391a9.342 9.342 0 01.632-3.608 9.261 9.261 0 011.967-3.077 9.143 9.143 0 012.994-2.063 9.06 9.06 0 017.103 0 9.144 9.144 0 012.995 2.063 9.261 9.261 0 011.967 3.077 9.34 9.34 0 01.63 3.608 9.299 9.299 0 01-2.755 6.395 9.094 9.094 0 01-6.388 2.63 9.094 9.094 0 01-6.39-2.63 9.299 9.299 0 01-2.755-6.395z" />
      </g>
    </svg>
  );
}

function SocialImage() {
  return (
    <>
      <div className="wall" style={{ left: layout.left, gap: layout.gap }}>
        {layout.columns.map((column, index) => (
          <div key={index} className="column" style={{ marginTop: column.offset, gap: layout.gap }}>
            {column.tiles.map((key) => (
              <img
                key={key}
                className="tile"
                src={`tiles/${key}.png`}
                alt=""
                style={{
                  width: tiles[key].width * layout.scale,
                  height: tiles[key].height * layout.scale,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="fade" />
      <div className="content">
        <div className="eyebrow">
          <Logo />
          Mantine
        </div>
        <h1>
          190+ components.
          <br />
          90+ hooks.
        </h1>
        <p>
          A fully featured React components library. Accessible, themeable, free and open source.
        </p>
        <div className="url">
          mantine.dev
          <ArrowRightIcon size={20} weight="bold" />
        </div>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<SocialImage />);
