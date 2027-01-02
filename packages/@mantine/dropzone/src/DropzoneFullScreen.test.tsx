import { createRef } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  DropzoneFullScreen,
  DropzoneFullScreenProps,
  DropzoneFullScreenStylesNames,
} from './DropzoneFullScreen';

const defaultProps: DropzoneFullScreenProps = {
  onDrop: () => {},
  withinPortal: false,
};

function dispatch(type: 'dragenter' | 'dragleave', types = ['Files']) {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, 'dataTransfer', { value: { types } });
  act(() => {
    document.dispatchEvent(event);
  });
}

describe('@mantine/dropzone/DropzoneFullScreen', () => {
  tests.itSupportsSystemProps<DropzoneFullScreenProps, DropzoneFullScreenStylesNames>({
    component: DropzoneFullScreen,
    props: defaultProps,
    children: true,
    styleProps: false,
    size: false,
    variant: false,
    mod: false,
    displayName: '@mantine/dropzone/DropzoneFullScreen',
    stylesApiSelectors: ['fullScreen'],
    selector: '.mantine-DropzoneFullScreen-fullScreen',
  });

  it('does not expose the hidden full screen dropzone as a button', () => {
    const { container } = render(<DropzoneFullScreen {...defaultProps} />);
    expect(container.querySelector('[role="button"]')).not.toBeInTheDocument();
  });

  it('ignores non-file drag events when tracking drag enter/leave', () => {
    const { container } = render(<DropzoneFullScreen {...defaultProps} />);
    const fullScreen = container.querySelector<HTMLElement>(
      '.mantine-DropzoneFullScreen-fullScreen'
    )!;

    expect(fullScreen).toHaveStyle({ opacity: '0' });

    dispatch('dragleave', ['text/plain']);
    dispatch('dragenter', ['Files']);
    expect(fullScreen).toHaveStyle({ opacity: '1' });

    dispatch('dragleave', ['text/plain']);
    expect(fullScreen).toHaveStyle({ opacity: '1' });

    dispatch('dragleave', ['Files']);
    expect(fullScreen).toHaveStyle({ opacity: '0' });

    dispatch('dragenter', ['Files']);
    expect(fullScreen).toHaveStyle({ opacity: '1' });
    dispatch('dragleave', ['Files']);
    expect(fullScreen).toHaveStyle({ opacity: '0' });
  });

  it.each([false, true])(
    'makes the whole surface inert outside an active file drag (withinPortal: %s)',
    (withinPortal) => {
      const view = (active: boolean, inert = false) => (
        <DropzoneFullScreen
          {...defaultProps}
          active={active}
          withinPortal={withinPortal}
          attributes={{ fullScreen: { inert } }}
        >
          <button type="button">Choose files</button>
        </DropzoneFullScreen>
      );
      const { container, rerender } = render(view(true), undefined, { env: 'default' });
      const wrapper = document.querySelector('.mantine-DropzoneFullScreen-fullScreen')!;
      const child = screen.getByText('Choose files');
      expect(container.contains(wrapper)).toBe(!withinPortal);
      expect(child.closest('[inert]')).toBe(wrapper);
      expect(wrapper.querySelector('input')!.closest('[inert]')).toBe(wrapper);

      dispatch('dragenter', ['text/plain']);
      expect(wrapper).toHaveAttribute('inert');
      dispatch('dragenter');
      dispatch('dragenter');
      dispatch('dragleave');
      expect(child.closest('[inert]')).toBeNull();
      expect(wrapper).toHaveStyle({ pointerEvents: 'all' });

      rerender(view(false));
      expect(wrapper).toHaveAttribute('inert');
      expect(wrapper).toHaveStyle({ opacity: '0', pointerEvents: 'none' });
      dispatch('dragenter');
      rerender(view(true));
      expect(wrapper).toHaveAttribute('inert');
      dispatch('dragenter');
      expect(wrapper).not.toHaveAttribute('inert');
      dispatch('dragleave');
      expect(wrapper).toHaveAttribute('inert');

      rerender(view(true, true));
      dispatch('dragenter');
      expect(wrapper).toHaveStyle({ opacity: '1' });
      expect(wrapper).toHaveAttribute('inert');
    }
  );

  it('keeps click and keyboard activation independent during a file drag', async () => {
    const onFileDialogOpen = jest.fn();
    const props = {
      ...defaultProps,
      onFileDialogOpen,
      inputProps: { onClickCapture: (event: React.MouseEvent) => event.preventDefault() },
    };
    const { container, rerender } = render(<DropzoneFullScreen {...props} />);
    const root = container.querySelector('.mantine-Dropzone-root')!;
    dispatch('dragenter');
    fireEvent.click(root);
    expect(onFileDialogOpen).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(root).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onFileDialogOpen).toHaveBeenCalledTimes(1);

    rerender(<DropzoneFullScreen {...props} activateOnClick activateOnKeyboard={false} />);
    expect(root).not.toHaveAttribute('tabindex');
    fireEvent.keyDown(root, { key: 'Enter' });
    expect(onFileDialogOpen).toHaveBeenCalledTimes(1);
    fireEvent.click(root);
    expect(onFileDialogOpen).toHaveBeenCalledTimes(2);
  });

  it.each([false, true])(
    'lets the browser focus an invalid file without exposing the idle drop target (withinPortal: %s)',
    async (withinPortal) => {
      const onInvalid = jest.fn();
      render(
        <form id="upload" onInvalid={onInvalid}>
          <button type="submit">Save</button>
          <DropzoneFullScreen
            {...defaultProps}
            withinPortal={withinPortal}
            inputProps={{ required: true, form: withinPortal ? 'upload' : undefined }}
          />
        </form>,
        undefined,
        { env: 'default' }
      );
      const save = screen.getByText('Save');
      const file = document.querySelector<HTMLInputElement>('input[type="file"]')!;
      const wrapper = file.closest('.mantine-DropzoneFullScreen-fullScreen')!;
      act(() => save.focus());
      expect(file.form!.checkValidity()).toBe(false);
      expect(save).toHaveFocus();
      await waitFor(() => expect(wrapper).toHaveAttribute('inert'));

      expect(fireEvent.invalid(file)).toBe(true);
      expect(file.closest('[inert]')).toBeNull();
      expect(wrapper).not.toBeVisible();
      act(() => file.focus());
      expect(file).toHaveFocus();
      expect(onInvalid).toHaveBeenCalledTimes(2);
      act(() => save.focus());
      expect(wrapper).toHaveAttribute('inert');
      expect(file.form!.id).toBe('upload');
    }
  );

  it('restores the drag surface while a custom file error has focus', () => {
    const { container } = render(<DropzoneFullScreen {...defaultProps} />);
    const file = container.querySelector('input')!;
    const wrapper = container.querySelector('.mantine-DropzoneFullScreen-fullScreen')!;
    file.setCustomValidity('Choose another file');
    expect(file.checkValidity()).toBe(false);
    expect(file.closest('[inert]')).toBeNull();
    act(() => file.focus());
    dispatch('dragenter');
    expect(wrapper).toBeVisible();
    expect(file.closest('[inert]')).toBeNull();
    act(() => file.blur());
    expect(wrapper).not.toHaveAttribute('inert');
    dispatch('dragleave');
    expect(wrapper).toHaveAttribute('inert');
  });

  it('respects explicit inertness on validation', () => {
    const { container } = render(
      <DropzoneFullScreen
        {...defaultProps}
        attributes={{ fullScreen: { inert: true } }}
        inputProps={{ required: true }}
      />
    );
    const file = container.querySelector('input')!;
    expect(file.checkValidity()).toBe(false);
    expect(file.closest('[inert]')).not.toBeNull();
  });

  it('keeps custom commands unavailable when validating across a ref change', () => {
    const view = (ref: React.Ref<HTMLDivElement>) => (
      <DropzoneFullScreen
        {...defaultProps}
        attributes={{ fullScreen: { ref } }}
        inputProps={{ required: true }}
      >
        <button type="button" style={{ visibility: 'visible' }}>
          Custom command
        </button>
      </DropzoneFullScreen>
    );
    const first = createRef<HTMLDivElement>();
    const second = createRef<HTMLDivElement>();
    const { rerender } = render(view(first));
    const file = first.current!.querySelector('input')!;
    const child = screen.getByText('Custom command');
    fireEvent.invalid(file);
    act(() => file.focus());
    rerender(view(second));

    expect(first.current).toBeNull();
    expect(second.current).toContainElement(file);
    expect(file).toHaveFocus();
    expect(file.closest('[inert]')).toBeNull();
    expect(child.closest('[inert]')).not.toBeNull();
    act(() => file.blur());
    expect(file.closest('[inert]')).toBe(second.current);
    dispatch('dragenter');
    expect(child.closest('[inert]')).toBeNull();
  });

  it('keeps openRef available independently of window drops and keyboard activation', async () => {
    const openRef = createRef<() => void>();
    const onFileDialogOpen = jest.fn();
    const onClickCapture = jest.fn((event: React.MouseEvent<HTMLInputElement>) =>
      event.preventDefault()
    );
    const view = (props: Partial<DropzoneFullScreenProps>) => (
      <>
        <button type="button" onClick={() => openRef.current?.()}>
          Choose externally
        </button>
        <DropzoneFullScreen
          {...defaultProps}
          activateOnKeyboard={false}
          openRef={openRef}
          onFileDialogOpen={onFileDialogOpen}
          inputProps={{ onClickCapture }}
          {...props}
        />
      </>
    );
    const { rerender } = render(view({ active: false }));
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Choose externally')).toHaveFocus();
    expect(onFileDialogOpen).toHaveBeenCalledTimes(1);
    expect(onClickCapture).toHaveBeenCalledTimes(1);

    for (const props of [{ disabled: true }, { loading: true }, { progress: 0 }]) {
      rerender(view(props));
      await userEvent.keyboard('{Enter}');
    }
    expect(onFileDialogOpen).toHaveBeenCalledTimes(1);
    expect(onClickCapture).toHaveBeenCalledTimes(1);

    rerender(view({}));
    await userEvent.keyboard('{Enter}');
    expect(onFileDialogOpen).toHaveBeenCalledTimes(2);
    expect(onClickCapture).toHaveBeenCalledTimes(2);
  });

  it.each(['text/plain', 'image/png'])('returns to inert after a %s drop', async (type) => {
    const onDrop = jest.fn();
    const onReject = jest.fn();
    const { container } = render(
      <DropzoneFullScreen
        {...defaultProps}
        accept={['text/plain']}
        onDrop={onDrop}
        onReject={onReject}
      />
    );
    const root = container.querySelector('.mantine-Dropzone-root')!;
    const file = new File(['data'], 'example', { type });
    dispatch('dragenter');
    expect(root.closest('[inert]')).toBeNull();
    fireEvent.drop(root, {
      dataTransfer: {
        types: ['Files'],
        files: [file],
        items: [{ kind: 'file', type, getAsFile: () => file }],
      },
    });
    await waitFor(() => expect(root.closest('[inert]')).not.toBeNull());
    expect(onDrop).toHaveBeenCalledTimes(type === 'text/plain' ? 1 : 0);
    expect(onReject).toHaveBeenCalledTimes(type === 'text/plain' ? 0 : 1);
  });
});
