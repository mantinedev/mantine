import dynamic from 'next/dynamic';
import type { SkillExample } from '../types';

export const THEMING_EXAMPLES: SkillExample[] = [
  {
    id: 'roastery-orders',
    title: 'Roastery back office',
    description:
      'Hearth preset with a brand color: orders grid, order drawer and form, roast plan, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is the back office of Grindstone, a coffee roastery that sells beans wholesale to cafés.

Theme: use the Hearth preset from themes.mantine.dev, but with our brand color #7b3f20 (roasted brown) as the primary color.

Build the wholesale orders page, where the sales team plans the week together with the roasters.

Data, hard-coded and generated relative to today:

- 8 coffees: name, origin, roast level, price per kg
- 30 cafés: name, city, contact person, email
- about 60 orders from the last 3 weeks and the coming week: order number, café, items (coffee, bag size of 250 g, 1 kg or 5 kg, quantity), status (new, roasting, packed, shipped, cancelled), ship date, notes, and the history of status changes with who made each change
- today's roast plan: batches for the coffees in the open orders, each with a target weight, the weight roasted so far and the roaster assigned
- a few notifications: new orders, a cancelled order, a batch finished

App shell:

- a sidebar with Orders (showing the number of new orders), Roast schedule, Cafés, Green coffee and Settings, and a switch between our two roasteries (Leeds, Bristol) at the top
- a header with search, a notifications button with the unread count that opens the list of notifications, a light/dark color scheme toggle and the user menu

Page:

- a page header with the title, a short description, and "Export CSV" and "New order" buttons
- four stat cards: open orders, kilograms to roast this week, orders shipping today, revenue this week; each shows the change from last week and a small trend line
- tabs over the orders: All, To roast, Ready to ship, Shipped, Cancelled, each with its count
- the orders table: search by café or order number, a filter by one or more cafés, a ship date range filter, sorting and pagination; the table shows what each order contains; selected orders can be marked as packed or have their labels printed in one go; each row has a menu with View, Duplicate and Cancel order, and cancelling asks for confirmation
- clicking an order opens its details at the side of the page: café and contact, items with prices, the total, the status history as a timeline, notes, and the next step for its status (Start roasting, Mark as packed, Mark as shipped)
- "New order" opens a form: café (searchable), ship date (not in the past, not on a Sunday), items as rows of coffee, bag size and quantity that can be added and removed, notes; the total weight and price update while the items change; required fields are validated; saving adds the order to the table and shows a notification
- today's roast plan next to the orders: each batch with its coffee, roaster and progress towards the target weight, and a chart of the kilograms roasted per day this week
- the page works on phones: the sidebar opens from a burger button and nothing scrolls the page sideways`,
    component: dynamic(() =>
      import('./RoasteryOrders/RoasteryOrders').then((module) => module.RoasteryOrders)
    ),
    embedded: true,
    loadCode: () => import('./RoasteryOrders/code.json'),
  },
  {
    id: 'relay-pipeline-run',
    title: 'CI pipeline run',
    description:
      'Slate preset with a brand color and fonts from a theme editor link: pipeline stages, live log viewer, tests grid, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is the web app of Relay, a CI service for small teams.

Theme: I made it in the theme editor, here is the link: https://themes.mantine.dev/?preset=slate&colors=relay:%233b5bdb&primary=relay&font=Inter&mono-font=JetBrains+Mono&radius=75

Build the pipeline run page, where a developer finds out why a run failed and gets it green again.

Data, hard-coded and generated relative to now:

- the team's 6 projects, each with its default branch and the status of its last run
- run #1842 of the relay-web project on the main branch: commit message, full SHA, author, trigger (push, pull request, schedule or manual), start time, duration and status
- the pipeline of the run: stages Install, Lint, Test, Build and Deploy; each job has a name, status (passed, failed, running, queued, skipped, cancelled), runner, duration, attempts and a log of a few hundred lines split into steps (Set up job, Checkout, Restore cache, Run, Upload artifacts); Test has unit tests in 4 shards, integration tests and end-to-end tests on Chromium and WebKit
- one unit test shard failed on both attempts, so Build and Deploy are skipped; its log ends with the failing assertion and a stack trace
- the test report: about 400 tests in 40 files with durations; 3 failed with an error message and a stack trace, 5 flaky (passed on retry), a few skipped
- the artifacts of the run: name, size and expiry (coverage report, test results, build output)
- the last 20 runs of main: number, status, duration

App shell:

- a sidebar with a project switcher at the top, the pages of the current project (Runs, Pipelines, Artifacts, Environments, Settings) and the team's build minutes used this month at the bottom
- a header with the breadcrumb of the run, a search that jumps to projects and runs from the keyboard (Ctrl+K), a light/dark color scheme toggle (also on Cmd+J) and the user menu

Page:

- a run header: status, run number and the commit message as the title; branch, short SHA that copies the full one, author, trigger, start time ("12 minutes ago", the exact time on hover) and duration; "Re-run failed jobs" as the main action and a menu with Re-run all jobs, Cancel run, Download logs and Copy link
- tabs: Pipeline, Tests (with the number of failed tests) and Artifacts
- Pipeline: the stages as columns of job cards (name, status, duration, attempt), the end-to-end jobs grouped as one matrix job; clicking a job shows its log under the stages
- the log: steps that collapse and expand, each with its duration; monospace lines with line numbers and timestamps; errors and warnings highlighted; a search with the number of matches and next/previous; toggles for timestamps and for wrapping long lines; clicking a line number copies a link to that line; a switch between the job's attempts
- the page opens with the failed job selected and its failing line scrolled into view
- Tests: the totals (passed, failed, flaky, skipped, duration), the failed tests first with their error and stack trace, then a table of all tests with search, a status filter and sorting by duration
- Artifacts: a list with size, expiry and a download button
- next to the pipeline: the run's details (runner, cache hits, environment) and a chart of the durations of the last 20 runs of main, colored by status
- "Re-run failed jobs" starts the failed job again: it queues, then runs with its log lines streaming in and its duration counting up, passes, and Build and Deploy run after it; a notification says when the run passes
- the page works on phones: the sidebar opens from a burger button, the stages stack vertically and nothing scrolls the page sideways; only long log lines scroll inside the log when wrapping is off`,
    component: dynamic(() =>
      import('./RelayPipelineRun/RelayPipelineRun').then((module) => module.RelayPipelineRun)
    ),
    embedded: true,
    loadCode: () => import('./RelayPipelineRun/code.json'),
  },
  {
    id: 'conference-landing',
    title: 'Conference landing page',
    description:
      'Saltwater Pass preset and its page style: speakers, schedule with saved talks, ticket checkout, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is the website of Northbound, a one-day conference for frontend engineers in Oslo, held on a Saturday about seven months from now.

Theme: we love the Saltwater Pass preset on themes.mantine.dev, make the site look like it, both the theme and the style of the page.

Build the landing page, where developers find out what the conference is about, plan their day and buy tickets.

Data, hard-coded and generated relative to today:

- 12 speakers: name, role, company, city, a short bio, links (GitHub, Bluesky, website) and their talk: title, abstract, level (beginner, intermediate, advanced) and topics (CSS, performance, accessibility, React, tooling, design systems); use portrait photos from Unsplash for the first 10 speakers, the last 2 have not sent a photo yet
- the schedule: doors open at 8:30, the opening keynote, talks in two rooms (Main hall and Fjord room) in 30-minute slots, two coffee breaks, lunch, lightning talks, the closing keynote and the after-party at 19:00
- tickets, prices without the 25% VAT: Early bird 3 900 NOK (sold out), Regular 4 900 NOK (38 left), Team of 5 21 000 NOK, Student 1 900 NOK (needs a student ID at the door); what each includes: talks, lunch and coffee, the after-party, recordings
- 10 sponsors in three tiers: gold, silver and community
- 8 questions for the FAQ with their answers
- the venue: Bryggehallen, a former harbour warehouse in Bjørvika, its address, how to get there from the airport and from Oslo Central Station, and three partner hotels with discount codes

Page:

- a sticky top navigation: the logo, links to the sections that highlight the section in view, a light/dark color scheme toggle (also on Cmd+J) and a Get tickets button; on phones the links move into a menu opened from a burger button
- a hero with the date, the venue, a short pitch, a countdown to the opening keynote and two calls to action: Get tickets and See the schedule
- speakers: cards with the photo (a placeholder for speakers without one), name, role, company and talk title, and a filter by topic; clicking a card opens the speaker's bio and talk abstract, with a link to the talk in the schedule
- the schedule: both rooms side by side along the timeline, switching to one room at a time on phones; breaks span both rooms; each talk shows its level and topics; a star saves a talk to "My schedule", which is kept after a reload, and a toggle shows only the saved talks
- tickets: a card per ticket with its price, what it includes and how many are left; a sold-out ticket cannot be chosen; choosing a ticket opens the checkout
- the checkout: the quantity (a Team of 5 counts as one ticket for five people), the name and email of each attendee, company and VAT number for the invoice (optional), a promo code (NORTH10 takes 10% off), a summary with the subtotal, discount, VAT and total that updates while typing, and accepting the terms; fields are validated; paying shows a confirmation with an order number and an "Add to calendar" button that downloads an .ics file
- sponsors grouped by tier, and a "Become a sponsor" link
- venue and travel: the address, the directions, and the partner hotels with discount codes that copy on click
- the FAQ, with a link to contact the organizers
- a newsletter signup with email validation and a confirmation message
- a footer with the code of conduct, contacts, social links and the previous editions
- the page works on phones and nothing scrolls the page sideways`,
    component: dynamic(() =>
      import('./ConferenceLanding/ConferenceLanding').then((module) => module.ConferenceLanding)
    ),
    embedded: true,
    loadCode: () => import('./ConferenceLanding/code.json'),
  },
  {
    id: 'kids-language-app',
    title: 'Kids language app',
    description:
      'Theme built from a brand color and a description: course path, segmented daily goal, full-screen lesson, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is Pip, a language-learning app for kids aged 8 to 12.

Theme: we have no theme yet, create one. Our brand color is orange #ff7a1a. The app should feel friendly and playful but stay easy to read for kids: rounded shapes, a rounded font, big tap targets. Light and dark color schemes.

Build the Learn screen a child sees after signing in, and the lesson it opens.

Data, hard-coded and generated relative to today:

- the child: name (Maya), an animal avatar, the language she learns (Spanish), her XP and level, a streak of 12 days with today's practice not done yet, and a gems balance
- the Spanish course: 6 units (Greetings, Family, Food, Animals, At school, Weekend) of 5 to 7 lessons each; each lesson has a title, a kind (words, listening, speaking, story) and 0 to 3 stars; the first units are done, the current lesson is in the third unit, the rest is locked
- the minutes practiced on each of the last 14 days, and a daily goal of 15 minutes with 8 done today
- 8 badges: 3 earned with the date, 1 in progress with its progress, 4 locked
- this week's leaderboard: Maya and 6 friends with their avatar, name and XP
- the current lesson: 10 exercises of four kinds: pick the picture for a word, choose the translation of a sentence, put the words of a sentence in order, and listen and type (the browser's speech synthesis reads the word, no audio files)

App shell:

- desktop: a sidebar with Learn, Practice, Badges, Leaderboard and Profile; the other pages can be simple; a header with the streak, the gems and the child's avatar menu (switch to the parents' area, light/dark color scheme, also on Cmd+J)
- phones: the same pages in a bottom navigation bar, the streak and gems at the top

Learn screen:

- a greeting with the child's name and avatar
- today's lesson: unit, lesson title and kind, progress through the lesson and a big Start button
- the course path: units as sections with their title and progress, lessons as round buttons on a winding vertical path; done lessons show their stars, the current lesson is bigger and gently bounces, locked lessons show a lock; a done lesson offers to practice it again, a locked one says which lesson unlocks it
- the daily goal as a ring (8 of 15 minutes) and the minutes of this week as small bars, today highlighted
- badges: the 3 earned and the one in progress with its progress, and a link to all badges
- this week's leaderboard: the top 3 and Maya's place
- the parents' area is behind a simple gate (a multiplication question) and holds the settings: sounds, daily goal (5, 10, 15 or 20 minutes) and a reminder time

Lesson (opens full screen over the app):

- a progress bar through the 10 exercises, hearts (3 lives) and a close button that asks before leaving
- each exercise kind as listed above; Check validates the answer and a panel at the bottom says whether it was right, shows the right answer when it was not, and moves on with Continue; a wrong answer costs a heart
- the keyboard works: number keys pick an answer, Enter checks and continues
- the end screen: the stars earned (fewer mistakes, more stars), the XP and minutes, a short celebration and the streak going up to 13 days; back on the Learn screen the lesson is done, the next one is unlocked and the daily goal ring has moved
- losing all hearts ends the lesson with a kind message and a Try again button

- the app works on phones and tablets: big tap targets, nothing scrolls the page sideways, and animations respect reduced motion`,
    component: dynamic(() =>
      import('./KidsLanguageApp/KidsLanguageApp').then((module) => module.KidsLanguageApp)
    ),
    embedded: true,
    loadCode: () => import('./KidsLanguageApp/code.json'),
  },
  {
    id: 'podcast-show-settings',
    title: 'Podcast show settings',
    description:
      'Palette and typography links from the theme editor, dark by default: settings sections, cover upload, team, danger zone, one save bar',
    prompt: `Create a new Next.js app (App Router, TypeScript) with Mantine in this folder. It is Tidecast, a podcast hosting platform.

Theme: our designer prepared the brand palette and the typography in the theme editor:

- palette: https://themes.mantine.dev/colors-generator/?color=0f766e&name=tide&dark=true&dark-color=2dd4bf
- typography: https://themes.mantine.dev/typography/?font=Inter&headings-font=Fraunces&headings-weight=600

Use the palette as the primary color. The app opens in the dark color scheme by default.

Build the show settings page, where a podcaster edits everything about one show.

Data, hard-coded and generated relative to today:

- the user's 3 shows with their cover art, title and number of episodes; the current show is Low Tide Stories
- the show: title, author, description, cover art, categories, language, explicit content, owner email, copyright and the RSS feed URL
- distribution to Apple Podcasts, Spotify, YouTube Music, Amazon Music and Pocket Casts: connected (with the date and the listing URL), pending review (since a date) or not connected
- the custom domain listen.lowtidestories.com, its DNS records (a CNAME and a TXT record) and its verification status (pending)
- the team: 4 members with avatar, name, email, role (owner, admin, editor) and when they were last active, and 1 pending invitation

App shell:

- a sidebar with a show switcher at the top (cover art and title), Dashboard, Episodes, Analytics, Show settings and Billing, and the user menu at the bottom; the other pages can be simple
- a header with the breadcrumb, a search that jumps to shows and episodes from the keyboard (Ctrl+K) and a light/dark color scheme toggle (also on Cmd+J)

Page:

- the settings in sections (Show details, Cover art, Categories, Distribution, Website, Team, Danger zone) with a table of contents beside them that highlights the section in view
- Show details: title, author, description with a character counter (up to 4000), language (searchable), explicit content, owner email and copyright; required fields are validated
- Cover art: drop an image or pick a file, with a preview; the image must be square, from 1400×1400 to 3000×3000 px, JPG or PNG, and a wrong file says what is wrong; the preview also shows the cover at the small size podcast apps use
- Categories: up to 3 category and subcategory pairs from the Apple Podcasts categories, the first one is the primary category
- Distribution: the RSS feed URL with a copy button, and each platform with its status and the action that fits it (connect, open the listing, check the review)
- Website: the custom domain; the DNS records to add, each value with a copy button; the verification status with a "Check again" button that verifies the domain after a few seconds
- Team: the members and their roles, which the owner can change; removing a member asks first; inviting someone by email with a role
- Danger zone: transfer the show to another member, unpublish it, and delete it after typing the show's title to confirm
- changes in any section show one bar at the bottom with Save and Discard; saving shows a notification; leaving the page with unsaved changes asks first
- the page works on phones: the sidebar opens from a burger button, the table of contents becomes a select at the top and nothing scrolls the page sideways`,
    component: dynamic(() =>
      import('./PodcastShowSettings/PodcastShowSettings').then(
        (module) => module.PodcastShowSettings
      )
    ),
    embedded: true,
    loadCode: () => import('./PodcastShowSettings/code.json'),
  },
  {
    id: 'magazine-article',
    title: 'Magazine article',
    description:
      'Theme built around type: reading serif, display headlines, margin notes, drop cap, reading settings, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is Margins, an online quarterly about cities, architecture and the people who live in them.

Theme: we have no theme yet, and typography is our brand, so build the theme around type: a serif made for long reading for the article text, a high-contrast display serif for headlines, and a neutral sans-serif for navigation, captions and controls. Our accent color is brick red #b4442a. Light and dark color schemes.

Build the article page, where people read one long feature from the current issue.

Data, hard-coded and generated relative to today:

- the current issue: number 14, its season and theme ("Thresholds"), and the 6 articles in it with title, author, section and reading time
- the article: "The Stoop Is a Room", about front steps as shared space in cities, about 2500 words in sections with headings and subheadings; a standfirst, the author (name, photo, short bio), the publication date, the reading time, photos from Unsplash with captions and credits, two pull quotes, a block quote with its source, a numbered list, a small table (five cities and their share of row houses), and 8 footnotes
- 3 related articles from earlier issues with a photo, title and section

Page:

- a masthead with the logo, the issue number and season, links to the sections, a search and a subscribe button; it shrinks to a thin bar with the article title and a reading progress line once the reader scrolls into the article
- the article header: section, title, standfirst, author with photo, date and reading time, and a large lead photo with its caption
- the article body set for reading: a comfortable line length, a drop cap on the first paragraph, headings in the display serif, pull quotes that break the column, figures with captions and credits, a photo that runs wider than the text, and a table that stays readable on phones
- footnotes: numbered markers in the text; on wide screens the notes sit in the margin next to their line, on smaller screens a marker shows the note on click and all notes are listed at the end with links back to their markers
- a table of contents of the article's sections that follows the scroll on wide screens
- reading settings in a menu: text size (four steps), serif or sans-serif body text, line spacing (two steps) and light or dark color scheme (also on Cmd+J); the choices are kept after a reload
- after the article: the author's bio, share buttons and copy link, the 3 related articles and a newsletter signup with email validation
- the rest of the issue: the other articles of issue 14 as a list with their section, author and reading time
- the page works on phones and nothing scrolls the page sideways; it also prints cleanly: only the article, its photos and the notes`,
    component: dynamic(() =>
      import('./MagazineArticle/MagazineArticle').then((module) => module.MagazineArticle)
    ),
    embedded: true,
    loadCode: () => import('./MagazineArticle/code.json'),
  },
  {
    id: 'ai-trip-planner',
    title: 'AI trip planner',
    description:
      'Theme from a written brand guide: chat with streaming replies, tool result cards, itinerary panel with drag and drop, light and dark',
    prompt: `Set up a new React app in this folder with Vite, TypeScript and Mantine. It is Atlas, an AI travel planner: people chat with an assistant that plans their trip with them.

Theme: follow our brand guide:

- colors: deep indigo #3730a3 as the primary color, coral #f97362 as an accent for highlights only, cool gray neutrals
- type: Geist for everything, headings at weight 700, a 15px base size because people read a lot of text in the chat
- shape: rounded, 12px corners on cards and inputs, pill-shaped buttons
- elevation: soft shadows instead of borders on cards
- light and dark color schemes

Build the chat screen.

Data, hard-coded and generated relative to today:

- 12 past conversations with a title and the time of the last message, 2 of them pinned
- the current conversation: planning a 5-day trip to Lisbon for two at the end of next spring, about 10 messages; the assistant's answers have paragraphs, lists, links and a table comparing three neighborhoods; one user message has a photo attached; two answers include tool results: 3 flight options (airline, times, stops, price) and 3 hotel options (photo from Unsplash, neighborhood, rating, price per night)
- the itinerary built so far: 5 days with morning, afternoon and evening items, some with a cost
- 4 suggested prompts for a new conversation

App shell:

- a sidebar with New chat, a search over conversations, the conversations (pinned first, then grouped by Today, Yesterday, Previous 7 days and Older) with rename, pin and delete in a menu, and the user menu at the bottom (plan, settings, light/dark color scheme, also on Cmd+J)
- the sidebar collapses to icons on desktop and opens from a burger button on phones

Page:

- the conversation: user and assistant messages; assistant messages are formatted (paragraphs, lists, tables, links) and have copy, retry and thumbs up/down actions; the time of a message shows on hover
- the composer: a text area that grows with its content, attaching files and photos (shown as removable chips with a preview), Enter sends and Shift+Enter adds a line, a model choice (Fast or Thorough), and a stop button while an answer is being written
- sending a message streams the reply word by word after a short typing indicator; the conversation follows the reply unless the reader scrolls up, and then a "Jump to latest" button appears
- tool results appear inside the answer as flight and hotel cards; choosing one adds it to the itinerary and a notification says so
- an itinerary panel beside the chat (it can be hidden on desktop and opens as a drawer on phones): the days and their items, the estimated total, export to calendar (.ics), and the items of a day can be reordered by dragging
- a new chat shows a greeting and the suggested prompts as cards
- a failed reply shows an inline error with a Retry button (the third message sent in a session fails once)
- the page works on phones and nothing scrolls the page sideways`,
    component: dynamic(() =>
      import('./AiTripPlanner/AiTripPlanner').then((module) => module.AiTripPlanner)
    ),
    embedded: true,
    loadCode: () => import('./AiTripPlanner/code.json'),
  },
];
