import type { ContentModel, EntryReference } from './types';

export const REFERENCES: EntryReference[] = [
  { key: 'ada-lovelace', title: 'Ada Lovelace', model: 'author' },
  { key: 'grace-hopper', title: 'Grace Hopper', model: 'author' },
  { key: 'pricing', title: 'Pricing', model: 'page' },
  { key: 'starter-plan', title: 'Starter plan', model: 'plan' },
  { key: 'contact', title: 'Contact us', model: 'page' },
];

export const TAGS = ['release', 'news', 'guide', 'product', 'design'];

export const MODELS: ContentModel[] = [
  {
    name: 'Blog post',
    key: 'blog_post',
    fields: [
      {
        type: 'text',
        key: 'title',
        label: 'Title',
        required: true,
        options: { display: 'input', maxLength: 120, defaultValue: '' },
      },
      {
        type: 'text',
        key: 'excerpt',
        label: 'Excerpt',
        description: 'Shown in previews',
        options: { display: 'textarea', maxLength: 240 },
      },
      {
        type: 'select',
        key: 'category',
        label: 'Category',
        required: true,
        options: {
          options: [
            { value: 'news', label: 'News' },
            { value: 'tutorial', label: 'Tutorial' },
            { value: 'opinion', label: 'Opinion' },
          ],
          defaultValue: 'news',
        },
      },
      {
        type: 'reference',
        key: 'author',
        label: 'Author',
        required: true,
        options: { targetModel: 'author', multiple: false },
      },
      {
        type: 'reference',
        key: 'related',
        label: 'Related entries',
        description: 'Link to other content',
        options: { targetModel: null, multiple: true },
      },
      { type: 'boolean', key: 'featured', label: 'Featured', options: { defaultValue: false } },
      { type: 'json', key: 'seo', label: 'SEO metadata', options: { defaultValue: '{}' } },
      { type: 'rich_text', key: 'body', label: 'Body', required: true, options: {} },
      { type: 'image', key: 'cover', label: 'Cover image', options: {} },
      { type: 'file', key: 'attachment', label: 'Attachment', options: {} },
    ],
  },
  {
    name: 'Landing page hero',
    key: 'landing_hero',
    fields: [
      {
        type: 'text',
        key: 'headline',
        label: 'Headline',
        required: true,
        options: { maxLength: 80, defaultValue: 'Make something great' },
      },
      {
        type: 'text',
        key: 'subtitle',
        label: 'Subtitle',
        options: { display: 'textarea', maxLength: 180 },
      },
      { type: 'image', key: 'hero_image', label: 'Hero image', required: true, options: {} },
      {
        type: 'boolean',
        key: 'show_button',
        label: 'Show button',
        options: { defaultValue: true },
      },
      {
        type: 'reference',
        key: 'destination',
        label: 'Button destination',
        options: { targetModel: 'page', multiple: false },
      },
    ],
  },
];
