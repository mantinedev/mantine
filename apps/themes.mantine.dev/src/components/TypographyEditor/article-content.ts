export type ArticleBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'blockquote'; text: string; cite: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'hr' };

export const ARTICLE: ArticleBlock[] = [
  { type: 'heading', level: 1, text: 'Setting type for long reads on screen' },
  {
    type: 'paragraph',
    text: 'Most interface text is read in glances: a label, a button, a row in a table. An article is different. The reader stays on the page for ten or twenty minutes, and every small decision about the type is repeated on every line. This guide walks through the choices that matter most for that kind of reading, in the order you are likely to make them.',
  },
  {
    type: 'paragraph',
    text: 'The examples use the Mantine theme, so every value mentioned below maps to a theme property. Change a control on the left and the text you are reading will follow. The **body text** is set with `theme.fontSizes.md` and `theme.lineHeights.md`, headings come from `theme.headings`, and code samples use `theme.fontFamilyMonospace`.',
  },
  { type: 'heading', level: 2, text: 'Start with the body text' },
  {
    type: 'paragraph',
    text: 'Everything else on the page is measured against the paragraph. A heading is large only in relation to the body, a caption is small for the same reason. So the first decision is the body size, and 16 pixels is a safe default for most screens. Reading apps and news sites often go to 18 or 19, which gives the text a calmer, more printed feel. Going below 15 saves space but costs attention, especially for anyone over forty.',
  },
  {
    type: 'paragraph',
    text: 'Line height works together with size. A line height of 1.5 to 1.65 keeps lines distinct without pulling the paragraph apart. Longer lines want more leading, so if the measure is wide, raise the line height a little. Shorter lines, as in a sidebar or a card, can take less. The _measure_ itself, the number of characters per line, should land between 55 and 75 for comfortable reading.',
  },
  {
    type: 'blockquote',
    text: 'Typography exists to honor content.',
    cite: 'Robert Bringhurst, The Elements of Typographic Style',
  },
  {
    type: 'paragraph',
    text: 'Weight is the quiet third variable. A regular weight of 400 is the norm, but some typefaces are drawn light and read better at 450 or 500 on screen. Bold text inside a paragraph should be clearly bolder than the surrounding words, otherwise the emphasis is lost. If the regular weight is heavy, pick 800 for bold rather than 700.',
  },
  { type: 'heading', level: 2, text: 'Choose a typeface for the job' },
  {
    type: 'paragraph',
    text: 'A sans serif with a generous x-height and open counters, such as Inter, Source Sans or IBM Plex Sans, is the usual answer for interfaces. Articles can afford more character. Serifs like Source Serif, Literata and Merriweather were designed for screens, and they carry long passages well. Whatever you choose, test it at the actual body size, in both color schemes, and with a paragraph of real text rather than a specimen line.',
  },
  {
    type: 'paragraph',
    text: 'A second typeface for headings is optional. One family at two weights is often enough, and it keeps the page quiet. When you do pair, make the two clearly different: a serif heading over a sans body, or a geometric display face over a humanist text face. Two similar sans serifs next to each other read as a mistake.',
  },
  { type: 'heading', level: 3, text: 'Loading fonts without a flash' },
  {
    type: 'paragraph',
    text: 'Web fonts arrive after the HTML, so the browser has to decide what to show in the meantime. Use `font-display: swap` so that text appears immediately in a fallback font, and pick a fallback with similar metrics to limit the reflow. Preconnect to the font host and load only the weights you use. Each extra weight is another request and another 20 to 40 kilobytes.',
  },
  {
    type: 'code',
    language: 'html',
    code: `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600&display=swap"
  rel="stylesheet"
/>`,
  },
  { type: 'heading', level: 2, text: 'Build a heading scale' },
  {
    type: 'paragraph',
    text: 'Headings should form a visible hierarchy with as few steps as the content needs. Most articles use three levels. The top level names the piece, the second divides it into sections, the third picks out a point inside a section. Level four and below rarely earn their place in running text, and when they appear they are usually better rendered as bold paragraph lead-ins.',
  },
  {
    type: 'paragraph',
    text: 'A modular scale gives the steps a common ratio, which makes the hierarchy feel intentional even when the reader cannot name it. The table below shows what a few popular ratios produce from a 14 pixel base. Mantine ships with a hand-tuned set that sits close to the minor third.',
  },
  {
    type: 'table',
    head: ['Ratio', 'Name', 'h3', 'h2', 'h1'],
    rows: [
      ['1.125', 'Major second', '19.9', '22.4', '25.2'],
      ['1.2', 'Minor third', '24.2', '29', '34.8'],
      ['1.25', 'Major third', '27.3', '34.2', '42.7'],
      ['1.333', 'Perfect fourth', '33.2', '44.2', '58.9'],
      ['1.5', 'Perfect fifth', '47.3', '70.9', '106.3'],
    ],
  },
  {
    type: 'paragraph',
    text: 'Large headings need tighter line height than body text. A 34 pixel title at 1.55 leaves an awkward gap between its lines, while 1.2 to 1.3 keeps a two line title together. Mantine lets you set a line height for each heading level, and the defaults get tighter as the size grows.',
  },
  { type: 'heading', level: 3, text: 'Weight and wrapping' },
  {
    type: 'paragraph',
    text: 'A single heading weight is enough for most pages. Bold is the default and a safe choice for sans serifs. Serif headings often look better at 600, or even at the regular weight with a larger size. Avoid widowed last words with `text-wrap: balance`, which distributes a title across its lines evenly. It is supported in every current browser and does nothing where it is not.',
  },
  {
    type: 'code',
    language: 'tsx',
    code: `import { createTheme } from '@mantine/core';

export const theme = createTheme({
  headings: {
    fontWeight: '600',
    textWrap: 'balance',
    sizes: {
      h1: { fontSize: '2.25rem', lineHeight: '1.2' },
      h2: { fontSize: '1.625rem', lineHeight: '1.3' },
    },
  },
});`,
  },
  { type: 'heading', level: 2, text: 'Check the details' },
  {
    type: 'paragraph',
    text: 'Once the scale is in place, read the page again as a reader would. Most problems show up in the small elements that are easy to forget while tuning the big ones.',
  },
  {
    type: 'list',
    ordered: true,
    items: [
      'Inline code like `theme.fontSizes` should sit on the baseline and match the surrounding text size. A monospace face is usually wider, so render it one step smaller.',
      'Links need to be visible without color. An underline is the convention readers know, and it survives both color schemes and color blindness.',
      '==Highlighted text== should be legible in dark mode too. Yellow on near black works, pale yellow on white does not survive the switch unchanged.',
      'Keyboard shortcuts such as [[Ctrl]] + [[K]] belong in `kbd` elements so that they look like keys rather than words.',
      'Lists should keep the body line height and get a small gap between items, enough to count them at a glance but not so much that the list falls apart.',
    ],
  },
  {
    type: 'paragraph',
    text: 'Finally, look at the page at 375 pixels wide. Headings that fit a desktop measure often wrap to three or four lines on a phone, and a 42 pixel title becomes a wall. If that happens, shrink the top levels on small screens or lower the ratio of the whole scale. The reader on the train deserves the same care as the one at a desk. Read more in the [Mantine typography guide](https://mantine.dev/theming/typography/).',
  },
  { type: 'hr' },
  {
    type: 'list',
    items: [
      'Body: 16 to 19 pixels, line height 1.5 to 1.65, 55 to 75 characters per line.',
      'Headings: three levels, a common ratio, tighter line height as size grows.',
      'Fonts: load only the weights you use and always give the browser a fallback.',
    ],
  },
];
