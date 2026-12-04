import { issue, issueArticles, publishedAt } from './issue';
import { photos, type Photo } from './photos';

/**
 * Inline markup used in paragraph text:
 * - `*words*` sets words in italics
 * - `[^3]` places the marker of footnote 3
 */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'pullquote'; text: string }
  | { type: 'blockquote'; text: string; source: string; work: string }
  | { type: 'figure'; photo: Photo; caption: string; layout: 'column' | 'wide' | 'inset' }
  | { type: 'ol'; items: string[] }
  | { type: 'table' };

export const footnotes: Record<number, string> = {
  1: 'The word comes from the Dutch *stoep*, which in the Netherlands still means the strip of pavement in front of a house as much as the steps themselves.',
  2: 'Observations were made on weekday evenings between 6 and 8\u00a0p.m. in late spring, on four blocks in Baltimore and two in Philadelphia. A person was counted once per hour regardless of how long they stayed.',
  3: 'The area, a sunken light well between the pavement and the basement windows, was crossed by a bridge of steps to the front door. Coal was delivered through it; so were most visitors of lower standing.',
  4: 'Brownstone is a Triassic sandstone, quarried mostly in New Jersey and the Connecticut River valley. It was cheap, easy to carve and, as owners learned within a generation, quick to flake.',
  5: 'In Baltimore the white steps are usually Cockeysville marble, quarried north of the city. Scrubbing them on Saturday mornings with Bon Ami was, for decades, a ritual of the block.',
  6: 'Figures are rounded estimates compiled by Margins from city housing surveys of different years. Definitions of a row house differ between countries, so read them as orders of magnitude, not a ranking.',
  7: 'The planner asked not to be named because her department has not published the guidance yet.',
  8: 'A raised entrance also keeps the ground floor dry in a flood and private from passers-by, which is why the type is returning in cities planning for heavier rain.',
};

export const article = {
  id: 'the-stoop-is-a-room',
  section: 'Streets',
  title: 'The Stoop Is a Room',
  standfirst:
    'Five steps, a railing and a landing the size of a doormat. For two centuries the front stoop was the most generous shared space a city built by accident. What happens to a street when nobody sits on it any more?',
  issueNumber: issue.number,
  publishedAt,
  leadPhoto: photos.colorfulRow,
  leadCaption:
    'Every house on the block meets the street the same way: a short climb, a landing and a door.',
  author: {
    name: 'Nadia Hollis',
    photo: photos.author,
    bio: 'Nadia Hollis writes about housing and public space. She lives on the second floor of a row house in Baltimore and has never once been invited to sit on her own stoop. Her last piece for Margins was about the politics of the bus bench.',
  },
};

export const blocks: Block[] = [
  {
    type: 'p',
    text: 'On the block where I live, the evening begins on the steps. Around six, Mrs. Alvarez carries a folding cushion out of number 14 and sets it on the third step, never the second, which she says is for children. By half past, the man from number 9 is on his own landing with a radio tuned to the ball game, and the twins from the corner house are using the railing as a balance beam. Nobody has arranged to meet. Nobody has to. The stoop is where you go when you want to be at home and outside at the same time.',
  },
  {
    type: 'p',
    text: 'The word is Dutch, carried to New Amsterdam in the seventeenth century along with the raised entrance it described.[^1] It has outlived the colony, the canal houses and most of the original buildings. What it names is harder to pin down. A stoop is not a porch, which is part of the house, and not a sidewalk, which belongs to the city. It is a threshold built to be lingered on, a room with a floor and no walls, and for a long time it was the place where city life was conducted at the scale of a single street.',
  },
  { type: 'h2', id: 'a-room-without-walls', text: 'A room without walls' },
  {
    type: 'p',
    text: 'Architects like to talk about the space between public and private as if it were a line. On a row house street it is a slope. You step off the sidewalk, which anyone can walk on, onto the bottom step, which anyone can sit on for a minute without being asked to move. Higher up, the steps belong more and more to the household, until the landing in front of the door is almost indoors. Each step is a degree of invitation, and everyone on the block knows how to read them.',
  },
  {
    type: 'p',
    text: 'That gradient is what makes the stoop work as a social space. A neighbor passing by can stop at the foot of the steps and talk without intruding. A teenager can claim the bottom step without claiming the house. A grandmother on the landing can see the whole block and still be, in every legal and emotional sense, at home. The stoop lets people choose how much of themselves to give to the street, and to change their minds without making a scene.',
  },
  {
    type: 'pullquote',
    text: 'A flat facade offers the street a door and a window. A stoop offers it a seat, a view and an excuse.',
  },
  { type: 'h3', id: 'five-feet-of-public-life', text: 'Five feet of public life' },
  {
    type: 'p',
    text: 'Last spring I spent a month of evenings counting who sat where on six blocks in Baltimore and Philadelphia.[^2] The numbers were small and the method was crude, but the pattern was hard to miss. On blocks where most houses still had their original steps, I counted between twenty and thirty people outside in a typical hour. On a block of the same age where the houses had been rebuilt with doors at sidewalk level, I rarely counted more than four, and most of them were walking somewhere else.',
  },
  {
    type: 'figure',
    photo: photos.familyOnSteps,
    caption:
      'The landing is wide enough for a family and narrow enough that anyone passing will say hello.',
    layout: 'inset',
  },
  {
    type: 'p',
    text: 'The difference was not the people. Both blocks had children, retirees, night-shift workers home in the early evening. The difference was that one block gave them somewhere to put their bodies. A flat facade offers the street a door and a window. A stoop offers it a seat, a view and an excuse.',
  },
  { type: 'h2', id: 'where-the-stoop-came-from', text: 'Where the stoop came from' },
  {
    type: 'p',
    text: 'Nobody designed the stoop to be sociable. It was a technical answer to two practical problems: water and coal. In the low, wet cities of the Netherlands, raising the ground floor a few feet above the street kept the house dry when canals overflowed. In the growing cities of the nineteenth century, a raised parlor floor left room for a half-sunken basement below, with its own door under the steps for servants, deliveries and the coal that heated the house.',
  },
  { type: 'h3', id: 'dutch-steps-english-areas', text: 'Dutch steps, English areas' },
  {
    type: 'p',
    text: 'London solved the same problem differently. Its terraced houses were set back behind an *area*, a light well that dropped from the pavement to the basement, crossed by a short bridge of steps to the front door.[^3] The English arrangement kept the street at arm’s length: you looked down into the area and up at the door, but there was nowhere to sit. The Dutch arrangement, carried to New York and from there down the East Coast, put the steps in front of the house, rising straight from the sidewalk. Sitting on them was, from the start, the obvious thing to do.',
  },
  {
    type: 'figure',
    photo: photos.canalHouses,
    caption:
      'The canal house raised its door above the waterline, and the cities that copied it kept the steps long after they stopped needing them.',
    layout: 'wide',
  },
  { type: 'h3', id: 'the-brownstone-boom', text: 'The brownstone boom' },
  {
    type: 'p',
    text: 'The stoop reached its full height in the brownstone districts of New York between the 1840s and the 1890s. Builders put up whole blocks at a time, faced in a soft brown sandstone that could be carved into balustrades, newel posts and pediments at little cost.[^4] The parlor floor rose higher with every decade, and the stoop rose with it, until a flight of ten or twelve steps was ordinary. It was a display of respectability: the higher the door, the further the household stood above the street.',
  },
  {
    type: 'p',
    text: 'In Baltimore and Philadelphia the stoops stayed low, three to five steps in white marble or scrubbed stone, and the effect was the opposite.[^5] A low stoop does not lift the house above the street; it pulls the street up to the house. Those cities ended up with the deepest stoop cultures in America, not because their steps were grand but because they were easy to sit on.',
  },
  {
    type: 'figure',
    photo: photos.brownstoneStoop,
    caption:
      'A high brownstone stoop announces the parlor floor. Its carved stone also makes a good backrest.',
    layout: 'column',
  },
  { type: 'h2', id: 'how-a-stoop-works', text: 'How a stoop works' },
  {
    type: 'p',
    text: 'Watch a good stoop for an evening and it starts to look less like a staircase and more like a piece of furniture with several settings. Over my month of counting, the same handful of uses came up again and again, roughly in this order of frequency:',
  },
  {
    type: 'ol',
    items: [
      '*A seat with a view.* The most common use by far: sitting, alone or in pairs, facing the street. The height of two or three steps puts a seated person’s eyes at the level of a standing passer-by, which makes conversation easy.',
      '*A waiting room.* For the delivery, the friend who is late, the child walking home from the bus. The stoop lets you wait for someone without making a show of it.',
      '*A stage.* Children perform on it, teenagers hold court on it, and once, on a Friday in May, a man played the trumpet from his landing for forty minutes to a small and appreciative crowd.',
      '*A shelf.* For groceries, strollers, plants, a bowl of water for the dog that lives three doors down, and the things people put out for whoever wants them.',
      '*A lookout.* The landing is the best place on the block to see who is coming, which is why older residents tend to sit at the top and keep an eye on everything below.',
    ],
  },
  {
    type: 'p',
    text: 'None of these uses needs the others, and none needs to be planned. That is the stoop’s great trick. It gives each household a small, defined piece of the street, and the sum of those small pieces is a public space that nobody had to program, fund or manage.',
  },
  {
    type: 'p',
    text: 'The stoop also keeps time. In winter it is a place to stamp the snow off your boots and nothing more. In the first warm week of spring it fills all at once, as if the whole block had been waiting for permission. By midsummer the evening shift on the steps runs past dark, and in the autumn it shrinks back to the hour after work, when the light is low and the air still holds some of the day. People who have lived on a stoop street for decades describe the year less by the calendar than by who was sitting out and when.',
  },
  {
    type: 'p',
    text: 'The stoop has an economy, too, and it is mostly invisible to people who do not live on it. Children sell lemonade from it and adults sell everything else: plates of food on a Sunday, old records, the contents of a late parent’s house laid out across six steps on a Saturday morning. Hair is braided on it and bikes are fixed on it. None of this appears in any account of what a city produces, and much of it would be impossible on a street where the front door opens straight onto the sidewalk.',
  },
  { type: 'h2', id: 'counting-the-steps', text: 'Counting the steps' },
  {
    type: 'p',
    text: 'How much of a city lives behind a stoop depends on how much of it was built as row houses, and the share varies enormously. The table below compares five cities where the type shaped whole districts.[^6]',
  },
  { type: 'table' },
  {
    type: 'p',
    text: 'The numbers say less than they seem to. A row house is not always a stoop house: much of London’s terraced stock opens straight onto the pavement or sits behind a front garden, and Amsterdam’s canal houses are a small share of a city that mostly lives in apartments. But where the row house dominates, so does the habit of sitting outside, and the two American cities at the top of the table are also the two where I saw the most people on their steps.',
  },
  { type: 'h2', id: 'who-gets-to-sit', text: 'Who gets to sit' },
  {
    type: 'p',
    text: 'It would be easy to make the stoop into a symbol of some lost neighborly golden age. It was never that simple. The same steps that let neighbors keep an eye out for each other let them keep an eye on each other, and on anyone who looked like they did not belong. The writer and activist Jane Jacobs, who lived above a candy store in Greenwich Village, made the watchful street the center of her argument for the city:',
  },
  {
    type: 'blockquote',
    text: 'There must be eyes upon the street, eyes belonging to those we might call the natural proprietors of the street.',
    source: 'Jane Jacobs',
    work: 'The Death and Life of Great American Cities, 1961',
  },
  {
    type: 'p',
    text: 'The phrase has been quoted so often that it is easy to miss the word *proprietors*. Eyes on the street are owners’ eyes. On a block where everyone sits out, that can feel like safety. To someone who does not live there, or who lives there but is not welcome on the steps, it can feel like surveillance. Several older residents I spoke to remembered blocks where certain stoops were understood to be off-limits to certain neighbors, and nobody ever had to say why.',
  },
  {
    type: 'pullquote',
    text: 'The stoop is still a room. The argument now is about who is allowed in it.',
  },
  {
    type: 'p',
    text: 'In recent years the stoop has become a site of a different kind of conflict. In gentrifying neighborhoods, long-time residents describe being asked by new neighbors, and sometimes by the police, to stop sitting on steps they have sat on for decades. A planner in one East Coast city told me that complaints about “loitering on residential steps” had become one of the most frequent kinds of call her department received.[^7] The stoop is still a room. The argument now is about who is allowed in it.',
  },
  { type: 'h2', id: 'the-stoop-after-the-car', text: 'The stoop after the car' },
  {
    type: 'p',
    text: 'The stoop’s long decline began in the twentieth century, and the car was only one cause of it. Air conditioning moved summer evenings indoors. Television gave the household somewhere else to look. Zoning codes and building regulations, written for detached houses and apartment towers, made new row houses rare and new stoops rarer still. When builders did put up attached houses, they set the door at grade for accessibility, or put a garage where the parlor steps used to be.',
  },
  {
    type: 'figure',
    photo: photos.brickTownhouses,
    caption:
      'Many terraces of the same age meet the street with a single step or none, and their front doors are rarely used for anything but coming and going.',
    layout: 'inset',
  },
  {
    type: 'p',
    text: 'Then, for a few strange months in 2020, the steps filled up again. With offices, bars and playgrounds closed, the stoop was the one outdoor room that every row house resident already owned. Neighbors who had nodded at each other for years started talking across the railings at a safe distance. Stoop concerts, stoop birthday parties and stoop happy hours appeared on blocks that had not seen much of anything for decades. Most of it faded when the city reopened. But it showed that the habit had not died, only gone dormant, waiting for a reason.',
  },
  { type: 'h3', id: 'building-stoops-again', text: 'Building stoops again' },
  {
    type: 'p',
    text: 'And yet the stoop is coming back, in small and scattered ways. Some cities now allow new townhouses to raise their ground floor and use the steps to meet flood rules.[^8] Architects designing low-rise housing are adding deep brick sills, built-in benches and wide landings in front of the door, hoping to recover what the old steps did without the old barriers to people who use wheelchairs or push strollers. A few have taken the opposite route and built a ramp wide enough to sit on.',
  },
  {
    type: 'p',
    text: 'The lesson of the stoop is not that every house needs a flight of steps. It is that a street becomes a place where people live, rather than a corridor they pass through, when each door gives them a few square feet of somewhere to be. A bench, a sill, a wide step, a low wall at the right height: the form matters less than the invitation.',
  },
  {
    type: 'p',
    text: 'On my block, the light goes around eight. Mrs. Alvarez picks up her cushion and says what she says every night, that it is getting cold, though it is June. The twins are called in. The man at number 9 turns off his radio and sits a minute longer in the quiet. Then the steps are empty, and the street is just a street again, until tomorrow.',
  },
];

export interface CityRowHouses {
  city: string;
  country: string;
  share: number;
  typical: string;
}

export const rowHouseTable: CityRowHouses[] = [
  {
    city: 'Philadelphia',
    country: 'United States',
    share: 61,
    typical: 'Brick, 3\u2060–\u20605\u00a0steps',
  },
  {
    city: 'Baltimore',
    country: 'United States',
    share: 57,
    typical: 'Marble, 3\u2060–\u20604\u00a0steps',
  },
  { city: 'Dublin', country: 'Ireland', share: 34, typical: 'Granite, 6\u2060–\u20608\u00a0steps' },
  { city: 'London', country: 'United Kingdom', share: 23, typical: 'Over an\u00a0area' },
  {
    city: 'Amsterdam',
    country: 'Netherlands',
    share: 14,
    typical: 'Brick, 2\u2060–\u20604\u00a0steps',
  },
];

/** Headings shown in the table of contents */
export const contents = blocks.filter(
  (block): block is Extract<Block, { type: 'h2' | 'h3' }> =>
    block.type === 'h2' || block.type === 'h3'
);

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Words in the body text, used for the reading time */
export const wordCount =
  countWords(article.standfirst) +
  blocks.reduce((sum, block) => {
    switch (block.type) {
      case 'ol':
        return sum + block.items.reduce((s, item) => s + countWords(item), 0);
      case 'figure':
        return sum + countWords(block.caption);
      case 'table':
        return sum + 40;
      default:
        return sum + countWords(block.text);
    }
  }, 0) +
  Object.values(footnotes).reduce((sum, note) => sum + countWords(note), 0);

/** Reading time at 230 words a minute */
export const readingMinutes = Math.max(1, Math.round(wordCount / 230));

/** The articles of the current issue, with the computed reading time of this feature */
export const currentIssueArticles = issueArticles.map((item) =>
  item.id === article.id ? { ...item, readingMinutes } : item
);
