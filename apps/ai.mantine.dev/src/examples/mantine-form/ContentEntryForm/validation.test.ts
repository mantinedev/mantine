import { MODELS } from './models';
import { entryPayload, initialValues, validateEntry } from './validation';

it('derives values and validation from an alternate model', () => {
  const model = MODELS[1];
  const values = initialValues(model);
  expect(values.values).toMatchObject({
    headline: 'Make something great',
    show_button: true,
    destination: [],
  });
  values.key = 'a-valid-key';
  expect(validateEntry(values, model)).toMatchObject({
    'values.hero_image': 'Hero image is required',
  });
  expect(validateEntry(values, model)).not.toHaveProperty(['values.body']);
});

it('validates each field against its own schema options', () => {
  const model = MODELS[0];
  const values = initialValues(model);
  values.key = 'valid-key';
  values.values.title = 'a'.repeat(121);
  values.values.seo = '{not json';
  values.values.category = 'unknown';
  values.values.author = ['pricing'];
  values.values.related = ['ada-lovelace', 'ada-lovelace'];
  values.tags = ['News', 'news'];
  expect(validateEntry(values, model)).toMatchObject({
    tags: 'Choose up to 10 unique tags',
    'values.title': 'Title must be 120 characters or less',
    'values.seo': 'SEO metadata must contain valid JSON',
    'values.category': 'Category has an invalid option',
    'values.author': 'Author has an invalid selection',
    'values.related': 'Related entries has an invalid selection',
    'values.body': 'Body is required',
  });
});

it('requires visible rich-text content rather than empty HTML', () => {
  const model = MODELS[0];
  const values = initialValues(model);
  values.values.body = '<p><br></p>';
  expect(validateEntry(values, model)).toMatchObject({ 'values.body': 'Body is required' });
  values.values.body = '<p title="a > b">&#160;</p>';
  expect(validateEntry(values, model)).toMatchObject({ 'values.body': 'Body is required' });
  values.values.body = '<p>&lt;3</p>';
  expect(validateEntry(values, model)).not.toHaveProperty(['values.body']);
});

it('serializes files as JSON-safe metadata in model order', () => {
  const model = MODELS[1];
  const values = initialValues(model);
  values.values.hero_image = new File(['image'], 'hero.png', { type: 'image/png' });
  const output = entryPayload(values, model);
  expect(Object.keys(output.values)).toEqual(model.fields.map((field) => field.key));
  expect(output.values.hero_image).toEqual({ name: 'hero.png', size: 5, type: 'image/png' });
});

it('outputs parsed JSON and scalar single references', () => {
  const values = initialValues(MODELS[0]);
  values.values.seo = '{"title":"Example"}';
  values.values.author = ['ada-lovelace'];
  expect(entryPayload(values, MODELS[0]).values).toMatchObject({
    seo: { title: 'Example' },
    author: 'ada-lovelace',
    related: [],
  });
  values.values.seo = '';
  values.values.author = [];
  expect(entryPayload(values, MODELS[0]).values).toMatchObject({ seo: null, author: null });
});

it('requires checked booleans only when the model marks them required', () => {
  const model = {
    ...MODELS[1],
    fields: MODELS[1].fields.map((field) =>
      field.key === 'show_button' ? { ...field, required: true } : field
    ),
  };
  const values = initialValues(model);
  values.values.show_button = false;
  expect(validateEntry(values, model)).toMatchObject({
    'values.show_button': 'Show button is required',
  });
  values.values.show_button = true;
  expect(validateEntry(values, model)).not.toHaveProperty(['values.show_button']);
});

it('preserves reference defaults when a model provides one', () => {
  const model = {
    ...MODELS[1],
    fields: MODELS[1].fields.map((field) =>
      field.key === 'destination'
        ? { ...field, options: { ...field.options, defaultValue: 'pricing' } }
        : field
    ),
  };
  expect(initialValues(model).values.destination).toEqual(['pricing']);
});

it('accepts keys containing only lowercase letters, digits and dashes', () => {
  const values = initialValues(MODELS[1]);
  values.key = '-entry--draft-';
  expect(validateEntry(values, MODELS[1])).not.toHaveProperty('key');
  values.key = 'Entry';
  expect(validateEntry(values, MODELS[1])).toHaveProperty('key');
  values.key = '---';
  expect(validateEntry(values, MODELS[1])).toHaveProperty('key');
});
