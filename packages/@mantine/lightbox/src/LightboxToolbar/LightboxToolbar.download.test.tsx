import { act, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { Lightbox } from '../Lightbox';
import { LightboxSlideData } from '../lightbox.types';
import { LightboxWrapper } from '../test-utils';
import { LightboxToolbar } from './LightboxToolbar';
import { createDownloadToolbarItem } from './toolbar-items';

const red = { src: 'red.jpg', alt: 'Red circle' };
const blue = { type: 'image' as const, src: 'blue.jpg', alt: 'Blue circle' };
const defaultProps = { opened: true, onClose: jest.fn(), slides: [red, blue], withDownload: true };

describe('@mantine/lightbox/LightboxToolbar download target', () => {
  it('describes the image at entry and waits for the controlled index to change', async () => {
    const onIndexChange = jest.fn();
    const view = (currentIndex: number) => (
      <Lightbox
        {...defaultProps}
        currentIndex={currentIndex}
        onIndexChange={onIndexChange}
        withInitialFocusPlaceholder={false}
      />
    );
    const { rerender } = await renderWithAct(view(0));
    const button = screen.getByRole('button', { name: 'Download' });
    const status = screen.getByRole('status');
    await waitFor(() => expect(button).toHaveFocus());
    expect(button).toHaveAttribute('aria-description', 'Red circle');
    expect(button).toHaveAccessibleDescription('Red circle');
    expect(button.closest('[aria-live]')).toBeNull();
    expect(screen.getByLabelText('Close')).not.toHaveAttribute('aria-description');

    await userEvent.keyboard('{End}');
    expect(onIndexChange.mock.calls).toEqual([[1]]);
    expect(button).toHaveAccessibleDescription('Red circle');
    expect(status).toHaveTextContent(/^Slide 1 of 2: Red circle$/);

    await act(async () => rerender(view(1)));
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Download');
    expect(button).toHaveAccessibleDescription('Blue circle');
    expect(status).toHaveTextContent(/^Slide 2 of 2: Blue circle$/);
    expect(onIndexChange).toHaveBeenCalledTimes(1);
  });

  it('updates the same button on replacement and clears stale targets', async () => {
    const view = (slide: LightboxSlideData) => (
      <LightboxWrapper withDownload slides={[slide]}>
        <LightboxToolbar />
      </LightboxWrapper>
    );
    const { rerender } = await renderWithAct(view(red));
    const button = screen.getByLabelText('Download');
    button.focus();
    rerender(view({ ...blue, alt: ' Blue\n  circle ' }));
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-description', 'Blue circle');

    const excluded: LightboxSlideData[] = [
      { src: 'photo.jpg', caption: 'Caption only' },
      { ...blue, alt: ' \t ' },
      { ...blue, alt: ' Download ' },
      { ...blue, alt: 'download' },
      { ...blue, src: ' ' },
      { type: 'video', src: 'clip.mp4', label: 'Demo', poster: 'still.jpg' },
    ];
    for (const slide of excluded) {
      rerender(view(slide));
      expect(button).toHaveFocus();
      expect(button).not.toHaveAttribute('aria-description');
    }

    rerender(view(red));
    expect(button).toHaveAccessibleDescription('Red circle');
    rerender(view({ type: 'custom', render: () => 'Details' }));
    expect(screen.queryByLabelText('Download')).not.toBeInTheDocument();
  });

  it('respects explicit download labels even when the string matches the default', async () => {
    const { rerender } = await renderWithAct(
      <Lightbox {...defaultProps} labels={{ downloadLabel: 'Download' }} />
    );
    const button = screen.getByLabelText('Download');
    expect(button).not.toHaveAttribute('aria-description');
    rerender(<Lightbox {...defaultProps} labels={{ downloadLabel: 'Save' }} />);
    expect(button).toHaveAccessibleName('Save');
    expect(button).not.toHaveAttribute('aria-description');
    rerender(<Lightbox {...defaultProps} labels={{ closeLabel: 'Dismiss' }} />);
    expect(button).toHaveAccessibleDescription('Red circle');
  });

  it('leaves custom items with the same key and label alone', async () => {
    const onClick = jest.fn();
    const item = { key: 'download', label: 'Download', icon: 'Save', onClick };
    const { rerender } = await renderWithAct(<Lightbox {...defaultProps} toolbarItems={[item]} />);
    const button = screen.getByLabelText('Download');
    expect(button).not.toHaveAttribute('aria-description');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Lightbox {...defaultProps} toolbarItems={() => [createDownloadToolbarItem('other.jpg')]} />
    );
    expect(screen.getByLabelText('Download')).not.toHaveAttribute('aria-description');
  });

  it('preserves authored help and restores the target when the help is withdrawn', async () => {
    const view = (title?: string) => (
      <Lightbox {...defaultProps} attributes={{ toolbarButton: { title, 'data-album': 'A' } }} />
    );
    const { rerender } = await renderWithAct(view('Original size'));
    const button = screen.getByLabelText('Download');
    expect(button).toHaveAccessibleDescription('Original size');
    expect(button).not.toHaveAttribute('aria-description');
    rerender(view());
    expect(button).toHaveAccessibleDescription('Red circle');
  });

  it('leaves a custom button renderer in control of its content', async () => {
    const renderRoot = (props: React.ComponentProps<'button'>) => (
      <button type="button" {...props}>
        Custom action
      </button>
    );
    await renderWithAct(
      <Lightbox {...defaultProps} attributes={{ toolbarButton: { renderRoot } }} />
    );
    const button = screen.getByLabelText('Download');
    expect(button).toHaveTextContent('Custom action');
    expect(button).not.toHaveAttribute('aria-description');
  });

  it.each([
    { toolbarButton: { 'aria-label': 'Download' } },
    { toolbarButton: { 'aria-labelledby': 'custom-name' } },
    { toolbarButton: { attributes: { root: { 'aria-describedby': 'help' } } } },
    { toolbarButton: { role: 'link' } },
    { toolbarButton: { component: 'a' } },
    { toolbarButton: { disabled: true } },
    { toolbarButton: { 'aria-disabled': true } },
    { toolbarButton: { 'data-disabled': true } },
    { toolbarButton: { attributes: { root: { hidden: true } } } },
    { toolbarGroup: { inert: true } },
    { toolbar: { 'aria-hidden': true } },
  ])('defers to toolbar overrides: %o', async (attributes) => {
    await renderWithAct(
      <LightboxWrapper withDownload slides={[red]} attributes={attributes}>
        <span id="custom-name">Save original</span>
        <span id="help">Full resolution</span>
        <LightboxToolbar />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Download')).not.toHaveAttribute('aria-description');
  });

  it.each([
    ['Lightbox', { labels: { downloadLabel: 'Download' } }, null],
    ['LightboxRoot', () => ({ labels: { downloadLabel: 'Download' } }), null],
    ['Lightbox', { attributes: { toolbarButton: { 'aria-description': 'Original' } } }, 'Original'],
    ['UnstyledButton', { title: 'Full size' }, null],
    ['UnstyledButton', { attributes: { root: { 'aria-hidden': true } } }, null],
    ['UnstyledButton', { attributes: { root: { 'aria-description': '' } } }, ''],
    ['UnstyledButton', () => ({ 'aria-description': 'Theme help' }), 'Theme help'],
    ['UnstyledButton', { attributes: { root: { 'data-album': 'A' } } }, 'Red circle'],
  ] as const)('respects %s defaults: %o', async (component, defaults, description) => {
    const theme = { components: { [component]: { defaultProps: defaults } } };
    await renderWithAct(
      <MantineProvider env="test" theme={theme}>
        <Lightbox {...defaultProps} />
      </MantineProvider>
    );
    expect(screen.getByLabelText('Download').getAttribute('aria-description')).toBe(description);
  });

  it('does not introduce description props into a styles transform', async () => {
    await renderWithAct(
      <MantineProvider env="test" stylesTransform={{ styles: () => () => ({}) }}>
        <Lightbox {...defaultProps} />
      </MantineProvider>
    );
    expect(screen.getByLabelText('Download')).not.toHaveAttribute('aria-description');
  });
});
