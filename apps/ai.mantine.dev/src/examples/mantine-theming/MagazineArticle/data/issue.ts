import { photos, type Photo } from './photos';

const DAY = 24 * 60 * 60 * 1000;

/** Everything is computed from the day the page is opened, so the demo never goes stale. */
const today = new Date();

const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'] as const;

function seasonOf(date: Date) {
  // Dec–Feb winter, Mar–May spring, Jun–Aug summer, Sep–Nov autumn
  const month = date.getMonth();
  const index = Math.floor(((month + 1) % 12) / 3);
  // A December issue belongs to the winter of the following year
  const year = month === 11 ? date.getFullYear() + 1 : date.getFullYear();
  return { index, label: `${SEASONS[index]} ${year}` };
}

/** Season label of the issue `back` quarters before the current one */
function seasonBefore(back: number) {
  const date = new Date(today);
  date.setMonth(date.getMonth() - back * 3);
  return seasonOf(date).label;
}

export const issue = {
  number: 14,
  season: seasonOf(today).label,
  theme: 'Thresholds',
};

export const sections = ['Streets', 'Architecture', 'People', 'Policy', 'Design', 'Photo essays'];

export interface IssueArticle {
  id: string;
  title: string;
  author: string;
  section: string;
  readingMinutes: number;
  dek: string;
}

/** The six articles of issue 14. The first one is the feature this page shows. */
export const issueArticles: IssueArticle[] = [
  {
    id: 'the-stoop-is-a-room',
    title: 'The Stoop Is a Room',
    author: 'Nadia Hollis',
    section: 'Streets',
    readingMinutes: 0, // computed from the text, see `currentIssueArticles` in article.ts
    dek: 'Front steps as the most generous shared space a city ever built by accident.',
  },
  {
    id: 'the-door-that-was-never-locked',
    title: 'The Door That Was Never Locked',
    author: 'Tomasz Wierzbicki',
    section: 'Architecture',
    readingMinutes: 9,
    dek: 'A history of the vestibule, the airlock between the street and the hall.',
  },
  {
    id: 'notes-from-a-lobby',
    title: 'Notes from a Lobby at 3 a.m.',
    author: 'Amara Osei',
    section: 'People',
    readingMinutes: 7,
    dek: 'A night doorman on the strangers who become neighbors and the neighbors who stay strangers.',
  },
  {
    id: 'who-owns-the-doorstep',
    title: 'Who Owns the Doorstep?',
    author: 'Daniel Ferrante',
    section: 'Policy',
    readingMinutes: 11,
    dek: 'Encroachment permits, sidewalk law and the few feet in front of your door.',
  },
  {
    id: 'the-waiting-room',
    title: 'The Waiting Room',
    author: 'Hana Mori',
    section: 'Design',
    readingMinutes: 8,
    dek: 'Bus shelters are the only rooms most cities build for people with nowhere to be.',
  },
  {
    id: 'every-gate-in-lisbon',
    title: 'Every Gate in Lisbon',
    author: 'Inês Carvalho',
    section: 'Photo essays',
    readingMinutes: 6,
    dek: 'Forty-one iron gates, photographed at the hour they are opened.',
  },
];

export interface RelatedArticle {
  id: string;
  title: string;
  section: string;
  issueNumber: number;
  season: string;
  photo: Photo;
}

export const relatedArticles: RelatedArticle[] = [
  {
    id: 'the-window-box-census',
    title: 'The Window Box Census',
    section: 'People',
    issueNumber: 13,
    season: seasonBefore(1),
    photo: photos.windowBoxes,
  },
  {
    id: 'a-short-history-of-the-mews',
    title: 'A Short History of the Mews',
    section: 'Architecture',
    issueNumber: 12,
    season: seasonBefore(2),
    photo: photos.mews,
  },
  {
    id: 'stairs-on-the-outside',
    title: 'Stairs on the Outside',
    section: 'Design',
    issueNumber: 11,
    season: seasonBefore(3),
    photo: photos.outsideStair,
  },
];

/** Publication date of the feature: three days ago */
export const publishedAt = new Date(today.getTime() - 3 * DAY);
