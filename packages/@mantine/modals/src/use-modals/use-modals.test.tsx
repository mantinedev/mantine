import { createRef, PropsWithChildren, useEffect } from 'react';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { ContextModalProps, ModalSettings } from '../context';
import { ModalsProvider } from '../ModalsProvider';
import { useModals } from './use-modals';

describe('@mantine/modals/use-modals', () => {
  describe('queue focus', () => {
    function setup(modalProps: ModalSettings = {}) {
      return renderHook(useModals, {
        wrapper: ({ children }: PropsWithChildren) => (
          <MantineProvider>
            <ModalsProvider modalProps={{ transitionProps: { duration: 0 }, ...modalProps }}>
              <button type="button">Open draft</button>
              {children}
            </ModalsProvider>
          </MantineProvider>
        ),
      }).result;
    }

    it('moves focus into a confirmation and back to the draft before returning to the opener', async () => {
      const bodyRef = createRef<HTMLDivElement>();
      const onClose = jest.fn();
      const modals = setup({
        attributes: { body: { ref: bodyRef } },
        closeButtonProps: { 'aria-label': 'Close draft' },
      });
      const opener = screen.getByRole('button', { name: 'Open draft' });
      opener.focus();
      const review = () =>
        modals.current.openConfirmModal({
          title: 'Send draft',
          withCloseButton: false,
          labels: { cancel: 'Go back', confirm: 'Send now' },
          onClose,
        });
      act(() => {
        modals.current.openModal({
          title: 'Draft message',
          children: (
            <button type="button" onClick={review}>
              Review draft
            </button>
          ),
        });
      });
      const dialog = screen.getByRole('dialog', { name: 'Draft message' });
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Close draft' })).toHaveFocus()
      );
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Review draft' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('dialog', { name: 'Send draft' })).toBe(dialog);
      expect(screen.getByRole('button', { name: 'Go back' })).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalledTimes(1);
      const restored = screen.getByRole('button', { name: 'Review draft' });
      expect(bodyRef.current).toContainElement(restored);
      expect(restored).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(opener).toHaveFocus());
    });

    it('honors data-autofocus on replacement without resetting focus on updates or background closes', async () => {
      const modals = setup({ withCloseButton: false });
      act(() => {
        modals.current.openModal({ modalId: 'first', children: <input aria-label="First" /> });
      });
      await waitFor(() => expect(screen.getByLabelText('First')).toHaveFocus());
      act(() => {
        modals.current.openModal({
          modalId: 'second',
          children: (
            <>
              <button type="button">Back</button>
              <input aria-label="Name" data-autofocus />
            </>
          ),
        });
      });
      expect(screen.getByLabelText('Name')).toHaveFocus();
      const back = screen.getByRole('button', { name: 'Back' });
      back.focus();
      act(() => modals.current.updateModal({ modalId: 'second', title: 'Updated' }));
      expect(back).toHaveFocus();
      act(() => modals.current.closeModal('first'));
      expect(back).toHaveFocus();
    });

    it('preserves focus placed by the incoming content', async () => {
      const modals = setup({ withCloseButton: false });
      act(() => {
        modals.current.openModal({ children: <button type="button">Next</button> });
      });
      await waitFor(() => expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus());
      act(() => {
        modals.current.openModal({
          children: (
            <>
              <input aria-label="First" />
              <input aria-label="Second" ref={(node) => node?.focus()} />
            </>
          ),
        });
      });
      expect(screen.getByLabelText('Second')).toHaveFocus();
    });

    it('does not move focus between queued modals with trapFocus disabled', () => {
      const modals = setup({ trapFocus: false });
      act(() => {
        modals.current.openModal({ children: <input aria-label="First" /> });
      });
      screen.getByLabelText('First').focus();
      act(() => {
        modals.current.openModal({
          modalId: 'second',
          children: <button type="button">Next</button>,
        });
      });
      expect(document.body).toHaveFocus();
      screen.getByRole('button', { name: 'Next' }).focus();
      act(() => modals.current.closeModal('second'));
      expect(document.body).toHaveFocus();
    });
  });

  it('returns modals state and actions of ModalsProvider', () => {
    const wrapper = ({ children }: PropsWithChildren<unknown>) => (
      <MantineProvider>
        <ModalsProvider>{children}</ModalsProvider>
      </MantineProvider>
    );

    const hook = renderHook(() => useModals(), { wrapper });
    expect(hook.result.current.modals).toEqual([]);

    act(() => {
      hook.result.current.openModal({ modalId: 'test-modal', children: 'Modal content' });
    });

    expect(hook.result.current.modals).toHaveLength(1);
    expect(hook.result.current.modals[0].id).toBe('test-modal');

    act(() => {
      hook.result.current.closeAll();
    });

    expect(hook.result.current.modals).toEqual([]);
  });

  it('correctly passes innerProps to a context modal', () => {
    const ContextModal = ({ innerProps }: ContextModalProps<{ text: string }>) => (
      <div>{innerProps.text}</div>
    );

    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider modals={{ contextTest: ContextModal }}>{children}</ModalsProvider>
      </MantineProvider>
    );

    const testContent = 'context-modal-test-content';
    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openContextModal('contextTest', {
          innerProps: { text: testContent },
          transitionProps: { duration: 0 },
        });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });
    expect(screen.getByText(testContent)).toBeInTheDocument();
  });

  it('correctly renders a confirm modal with labels from the provider', () => {
    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider labels={{ cancel: 'ProviderCancel', confirm: 'ProviderConfirm' }}>
          {children}
        </ModalsProvider>
      </MantineProvider>
    );

    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openConfirmModal({ transitionProps: { duration: 0 } });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });
    expect(screen.getByText('ProviderCancel')).toBeInTheDocument();
    expect(screen.getByText('ProviderConfirm')).toBeInTheDocument();
  });

  it('correctly renders a confirm modal with overwritten provider labels', () => {
    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider labels={{ cancel: 'ProviderCancel', confirm: 'ProviderConfirm' }}>
          {children}
        </ModalsProvider>
      </MantineProvider>
    );

    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openConfirmModal({
          labels: { confirm: 'Confirm', cancel: 'Cancel' },
          transitionProps: { duration: 0 },
        });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });
    expect(screen.getByText('Confirm')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('correctly renders a confirm modal with labels as HTMLElement', () => {
    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider>{children}</ModalsProvider>
      </MantineProvider>
    );

    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openConfirmModal({
          labels: {
            confirm: <span data-testid="confirm-label">Confirm</span>,
            cancel: <span data-testid="cancel-label">Cancel</span>,
          },
          transitionProps: { duration: 0 },
        });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });

    expect(screen.getByRole('button', { name: 'Confirm' })).toContainElement(
      screen.getByTestId('confirm-label')
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toContainElement(
      screen.getByTestId('cancel-label')
    );
  });

  it('does not open a duplicate modal when the same modalId is used twice', () => {
    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider>{children}</ModalsProvider>
      </MantineProvider>
    );

    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openModal({
          modalId: 'duplicate-id',
          title: 'First title',
          children: <div>First content</div>,
          transitionProps: { duration: 0 },
        });
        modals.openModal({
          modalId: 'duplicate-id',
          title: 'Second title',
          children: <div>Second content</div>,
          transitionProps: { duration: 0 },
        });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });
    expect(screen.getByText('First title')).toBeInTheDocument();
    expect(screen.getByText('First content')).toBeInTheDocument();
    expect(screen.queryByText('Second title')).not.toBeInTheDocument();
    expect(screen.queryByText('Second content')).not.toBeInTheDocument();
  });

  it('correctly renders a regular modal with children and a title', () => {
    const wrapper = ({ children }: any) => (
      <MantineProvider>
        <ModalsProvider>{children}</ModalsProvider>
      </MantineProvider>
    );

    const Component = () => {
      const modals = useModals();

      useEffect(() => {
        modals.openModal({
          title: 'Test title',
          children: <h1>Children</h1>,
          transitionProps: { duration: 0 },
        });
      }, []);

      return <div>Empty</div>;
    };

    render(<Component />, { wrapper });
    expect(screen.getByText('Test title')).toBeInTheDocument();
    expect(screen.getByText('Children')).toBeInTheDocument();
  });
});
