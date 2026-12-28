import { Cascader, CascaderOption } from './Cascader';

export default { title: 'Cascader' };

const data: CascaderOption[] = [
  {
    value: 'asia',
    label: 'Asia',
    children: [
      {
        value: 'jp',
        label: 'Japan',
        children: [
          { value: 'tokyo', label: 'Tokyo' },
          { value: 'osaka', label: 'Osaka' },
        ],
      },
      {
        value: 'kr',
        label: 'South Korea',
        children: [
          { value: 'seoul', label: 'Seoul' },
          { value: 'busan', label: 'Busan', disabled: true },
        ],
      },
    ],
  },
  {
    value: 'europe',
    label: 'Europe',
    children: [
      {
        value: 'fr',
        label: 'France',
        children: [
          { value: 'paris', label: 'Paris' },
          { value: 'lyon', label: 'Lyon' },
        ],
      },
      { value: 'de', label: 'Germany', disabled: true },
    ],
  },
];

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 340 }}>
      <Cascader label="Location" placeholder="Pick location" data={data} />
    </div>
  );
}
