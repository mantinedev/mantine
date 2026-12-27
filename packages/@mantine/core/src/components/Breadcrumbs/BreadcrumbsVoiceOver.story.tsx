import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Anchor } from '../Anchor';
import { Breadcrumbs } from './Breadcrumbs';

export default { title: 'VoiceOver/Breadcrumbs' };

const itemStyle = { display: 'inline-block', width: 112 };

function Trail({ mode }: { mode: 'plain' | 'parents' | 'descendants' | 'reveal' }) {
  const [preview, setPreview] = useState('None');
  const plain = mode === 'plain';
  const fromEnd = mode === 'descendants';
  const reveal = mode === 'reveal' && preview !== 'None';
  const previewPage = (name: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPreview(name);
  };

  return (
    <>
      <VoiceOverStart />
      <Breadcrumbs
        {...(!plain && { 'aria-label': 'Project path' })}
        style={{ width: plain || reveal ? 480 : 176 }}
        styles={plain ? undefined : { breadcrumb: { ...itemStyle, flex: 'none' } }}
        separator={plain ? 'then' : '/'}
        collapse={!plain}
        collapseFrom={fromEnd ? 'end' : 'start'}
        minVisibleItems={1}
        overflowButtonProps={fromEnd ? { 'aria-label': 'Show remaining pages' } : undefined}
      >
        <span style={itemStyle}>
          <a href="#home" onClick={previewPage('Home')}>
            Home
          </a>
        </span>
        <Anchor href="#work" style={itemStyle} onClick={previewPage('Work')}>
          Work
        </Anchor>
        {plain ? (
          <a href="#atlas" aria-current="page" onClick={previewPage('Atlas')}>
            Atlas
          </a>
        ) : (
          <span style={itemStyle} aria-current="page">
            Atlas
          </span>
        )}
      </Breadcrumbs>
      <output aria-label="Page preview">Preview: {preview}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Plain() {
  return <Trail mode="plain" />;
}

export function Parents() {
  return <Trail mode="parents" />;
}

export function Descendants() {
  return <Trail mode="descendants" />;
}

export function Reveal() {
  return <Trail mode="reveal" />;
}
