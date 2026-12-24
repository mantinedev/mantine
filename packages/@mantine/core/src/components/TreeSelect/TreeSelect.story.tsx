import { TreeNodeData } from '../Tree';
import { TreeSelect } from './TreeSelect';

export default { title: 'TreeSelect' };

const simpleData: TreeNodeData[] = [
  {
    value: 'frontend',
    label: 'Frontend',
    children: [
      {
        value: 'react',
        label: 'React',
        children: [
          { value: 'nextjs', label: 'Next.js' },
          { value: 'remix', label: 'Remix' },
          { value: 'gatsby', label: 'Gatsby' },
        ],
      },
      {
        value: 'vue',
        label: 'Vue',
        children: [
          { value: 'nuxt', label: 'Nuxt' },
          { value: 'vitepress', label: 'VitePress' },
        ],
      },
      { value: 'angular', label: 'Angular' },
      { value: 'svelte', label: 'Svelte' },
    ],
  },
  {
    value: 'backend',
    label: 'Backend',
    children: [
      { value: 'nodejs', label: 'Node.js' },
      { value: 'python', label: 'Python' },
      { value: 'go', label: 'Go' },
      { value: 'rust', label: 'Rust' },
    ],
  },
  {
    value: 'devops',
    label: 'DevOps',
    children: [
      { value: 'docker', label: 'Docker' },
      { value: 'kubernetes', label: 'Kubernetes' },
      { value: 'terraform', label: 'Terraform' },
    ],
  },
];

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <TreeSelect data={simpleData} placeholder="Select a technology" label="Technology" />
    </div>
  );
}
