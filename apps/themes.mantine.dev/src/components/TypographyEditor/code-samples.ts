export const TS_SAMPLE = `export interface FluidTypeOptions {
  /** Font size at the narrowest viewport, px */
  minSize: number;
  /** Font size at the widest viewport, px */
  maxSize: number;
  minViewport?: number;
  maxViewport?: number;
}

const ROOT_FONT_SIZE = 16;

const round = (value: number) => Number(value.toFixed(4));
const toRem = (px: number) => \`\${round(px / ROOT_FONT_SIZE)}rem\`;

export function fluidType({
  minSize,
  maxSize,
  minViewport = 320,
  maxViewport = 1280,
}: FluidTypeOptions): string {
  if (minViewport >= maxViewport) {
    throw new Error(\`minViewport (\${minViewport}) must be less than maxViewport\`);
  }

  const slope = (maxSize - minSize) / (maxViewport - minViewport);
  const intercept = minSize - slope * minViewport;
  const preferred = \`\${toRem(intercept)} + \${round(slope * 100)}vw\`;

  return \`clamp(\${toRem(minSize)}, \${preferred}, \${toRem(maxSize)})\`;
}

export const headingSizes: Record<'h1' | 'h2' | 'h3', string> = {
  h1: fluidType({ minSize: 28, maxSize: 44 }),
  h2: fluidType({ minSize: 24, maxSize: 34 }),
  h3: fluidType({ minSize: 20, maxSize: 26 }),
};`;

export const CSS_SAMPLE = `:root {
  --article-measure: 68ch;
  --article-leading: 1.65;
}

.article {
  max-width: var(--article-measure);
  margin-inline: auto;
  font-size: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  line-height: var(--article-leading);
  font-feature-settings: 'kern', 'liga', 'calt';
  hyphens: auto;
  text-wrap: pretty;
}

.article :where(h1, h2, h3) {
  margin-block: 1.5em 0.5em;
  line-height: 1.2;
  text-wrap: balance;
}

.article :where(p, ul, ol, blockquote) {
  margin-block: 0 1.25em;
}

.article :where(code, kbd, pre) {
  font-family: var(--mantine-font-family-monospace);
  font-size: 0.875em;
}

.article a {
  text-underline-offset: 0.2em;
  transition: text-decoration-color 150ms ease;
}`;
