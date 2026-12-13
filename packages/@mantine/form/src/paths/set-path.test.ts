import { setPath } from './set-path';

const values = {
  name: 'John',
  age: 42,
  description: ['male', 'mid-age'],
  job: {
    title: 'Engineer',
    permissions: {
      admin: false,
      user: true,
    },
  },

  duties: [
    {
      title: 'Drink coffee',
      when: [{ morning: true }, { afternoon: false }, { evening: false }],
      info: {
        active: true,
        activity: [
          { date: 'yesterday', event: 'log' },
          { date: 'today', event: 'log' },
        ],
      },
    },
    {
      title: 'Do the job',
      when: [{ morning: false }, { afternoon: true }, { evening: false }],
      info: {
        active: true,
        activity: [
          { date: 'yesterday', event: 'log' },
          { date: 'today', event: 'log' },
        ],
      },
    },
  ],
};

describe('@mantine/form/set-path', () => {
  it('sets value at root property', () => {
    expect(setPath('name', 'Jane', values)).toStrictEqual({ ...values, name: 'Jane' });
    expect(setPath('age', 25, values)).toStrictEqual({ ...values, age: 25 });
  });

  it('sets plain array path', () => {
    expect(setPath('description.1', 'young', values)).toStrictEqual({
      ...values,
      description: ['male', 'young'],
    });
    expect(setPath('description.0', 'female', values)).toStrictEqual({
      ...values,
      description: ['female', 'mid-age'],
    });
  });

  it('sets nested object path', () => {
    expect(setPath('job.permissions.user', false, values)).toStrictEqual({
      ...values,
      job: {
        title: 'Engineer',
        permissions: {
          admin: false,
          user: false,
        },
      },
    });
  });

  it('sets deeply nested path', () => {
    expect(setPath('duties.1.info.activity.0.event', 'test', values)).toStrictEqual({
      ...values,
      duties: [
        {
          title: 'Drink coffee',
          when: [{ morning: true }, { afternoon: false }, { evening: false }],
          info: {
            active: true,
            activity: [
              { date: 'yesterday', event: 'log' },
              { date: 'today', event: 'log' },
            ],
          },
        },
        {
          title: 'Do the job',
          when: [{ morning: false }, { afternoon: true }, { evening: false }],
          info: {
            active: true,
            activity: [
              { date: 'yesterday', event: 'test' },
              { date: 'today', event: 'log' },
            ],
          },
        },
      ],
    });
  });
  it('keeps built-in objects intact and does not write through them', () => {
    const date = new Date(2024, 0, 1);
    const values = { date, other: '' };
    const result = setPath('date.x', 1, values);

    expect(result.date).toBe(date);
    expect(result.date.getTime()).toBe(date.getTime());
    expect(setPath('other', 'next', values)).toStrictEqual({ date, other: 'next' });
  });

  it('keeps the prototype of class instances', () => {
    class Point {
      constructor(
        public x = 0,
        public y = 0
      ) {}

      sum() {
        return this.x + this.y;
      }
    }

    const result = setPath('point.x', 5, { point: new Point(1, 2) });
    expect(result.point).toBeInstanceOf(Point);
    expect(result.point.sum()).toBe(7);
  });

  it('does not traverse an inherited root field', () => {
    const defaults = { label: 'original' };
    const fields = Object.create({ defaults });

    const result = setPath('defaults.label', 'updated', fields);

    expect(defaults.label).toBe('original');
    expect(Object.hasOwn(result, 'defaults')).toBe(false);
  });

  it('can add a leaf under an own field that shadows an inherited name', () => {
    const fields = { meta: { toString: {} } };

    expect(setPath('meta.toString.label', 'updated', fields)).toStrictEqual({
      meta: { toString: { label: 'updated' } },
    });
    expect(fields.meta.toString).toStrictEqual({});
  });

  it.each([undefined, null, 0])('ignores a path through a non-object value (%p)', (meta) => {
    expect(setPath('meta.label', 'updated', { meta })).toStrictEqual({ meta });
  });

  it('does not pollute Object.prototype with prototype-polluting paths', () => {
    expect(setPath('__proto__.polluted', 'YES', { name: '' })).toStrictEqual({ name: '' });
    expect(({} as any).polluted).toBeUndefined();

    expect(setPath('constructor.prototype.polluted', 'YES', { name: '' })).toStrictEqual({
      name: '',
    });
    expect(({} as any).polluted).toBeUndefined();
  });
});
