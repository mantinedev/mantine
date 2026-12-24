import type { Configuration } from './configuration';
import classes from './Designer.module.css';

export function PresetDiagram({ config }: { config: Configuration }) {
  const { header, navbar, aside, footer, rail, layout, headroom } = config;
  const left = navbar.enabled && !navbar.collapsed.desktop ? (rail ? 16 : 34) : 0;
  const right = aside.enabled && !aside.collapsed.desktop ? 32 : 0;
  const top = header.enabled && !header.collapsed ? 16 : 0;
  const bottom = footer.enabled && !footer.collapsed ? 12 : 0;
  const width = 144 - left - right;
  const alt = layout === 'alt';
  const barX = alt ? left : 0;
  const barWidth = alt ? width : 144;
  const y = alt ? 0 : top;
  const height = alt ? 82 : 82 - top - bottom;
  return (
    <svg viewBox="-4 -4 152 90" className={classes.diagram} aria-hidden="true">
      {top > 0 && (
        <g transform={`translate(${barX}, 0)`}>
          <rect width={barWidth} height="13" rx="3" />
          <circle cx="7" cy="6.5" r="2.8" fill="var(--diagram-accent)" />
          <rect x="14" y="5" width="18" height="3" rx="1.5" fill="currentColor" />
          {headroom !== 'off' && (
            <path
              d={`m${barWidth - 17} 8 4-3 4 3`}
              stroke="var(--diagram-accent)"
              strokeWidth="2"
              fill="none"
            />
          )}
        </g>
      )}
      {left > 0 && (
        <g transform={`translate(0, ${y})`}>
          <rect width={left - 3} height={height} rx="3" />
          {[9, 18, 27, 36].map((cy) => (
            <g key={cy} fill="currentColor">
              <circle cx="6" cy={cy} r="2" />
              {!rail && <rect x="11" y={cy - 1.5} width="14" height="3" rx="1.5" />}
            </g>
          ))}
          {rail && (
            <path
              d={`m5 ${height - 12} 3 3-3 3`}
              stroke="var(--diagram-accent)"
              strokeWidth="2"
              fill="none"
            />
          )}
        </g>
      )}
      {right > 0 && (
        <g transform={`translate(${147 - right}, ${y})`}>
          <rect width={right - 3} height={height} rx="3" />
          <circle cx="9" cy="11" r="4.5" fill="currentColor" />
          <path d="M6 22h17M6 29h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(${left}, ${top})`}>
        <rect width={width} height={82 - top - bottom} rx="3" />
        <rect x="7" y="8" width={width * 0.46} height="4" rx="2" fill="currentColor" />
        {[21, 31, 41].map((cy) => (
          <g key={cy} fill="currentColor">
            <rect x="7" y={cy} width="5" height="5" rx="1.5" />
            <rect
              x="17"
              y={cy + 1}
              width={(width - 23) * (cy === 31 ? 0.63 : 0.84)}
              height="3"
              rx="1.5"
            />
          </g>
        ))}
      </g>
      {bottom > 0 && (
        <g transform={`translate(${barX}, 73)`}>
          <rect width={barWidth} height="9" rx="3" />
          <rect x="5" y="3" width="20" height="3" rx="1.5" fill="currentColor" />
          <rect
            x={barWidth - 17}
            y="3"
            width="12"
            height="3"
            rx="1.5"
            fill="var(--diagram-accent)"
          />
        </g>
      )}
    </svg>
  );
}
