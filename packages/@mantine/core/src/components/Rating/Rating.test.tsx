import { createRef } from 'react';
import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render, screen, tests } from '@mantine-tests/core';
import { Rating, RatingProps, RatingStylesNames } from './Rating';

const defaultProps: RatingProps = {};

function getRoot(container: HTMLElement) {
  const root = container.querySelector('[class*="root"]') as HTMLElement;
  root.getBoundingClientRect = () =>
    ({
      left: 0,
      right: 500,
      width: 500,
      top: 0,
      bottom: 20,
      height: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;

  return root;
}

function touchList(...points: [number, number][]) {
  return points.map(([clientX, clientY]) => ({ clientX, clientY }));
}

describe('@mantine/core/Rating', () => {
  tests.axe([
    <Rating key="1" aria-label="Product rating" defaultValue={3} />,
    <Rating key="2" readOnly value={3.5} fractions={2} />,
  ]);

  tests.itSupportsSystemProps<RatingProps, RatingStylesNames>({
    component: Rating,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/Rating',
    stylesApiSelectors: ['root', 'starSymbol', 'input', 'label', 'symbolBody', 'symbolGroup'],
  });

  it('clears rating when clicking the same value with allowClear=true', async () => {
    const spy = jest.fn();
    render(<Rating allowClear onChange={spy} defaultValue={3} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3'); // Find input with value 3

    await userEvent.click(thirdInput!.nextElementSibling as HTMLElement); // Click the label

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(0);
  });

  it('supports direct activation of the checked and unchecked fractional radios', () => {
    const spy = jest.fn();
    render(
      <form aria-label="Review">
        <Rating name="score" fractions={2} defaultValue={1.5} allowClear onChange={spy} />
      </form>
    );

    const form = screen.getByRole('form') as HTMLFormElement;
    const initial = screen.getByRole('radio', { name: '1.5' });
    const next = screen.getByRole('radio', { name: '1' });
    initial.focus();
    fireEvent.click(initial, { detail: 1 });
    expect(initial).toHaveFocus();
    expect(new FormData(form).get('score')).toBe('0');

    act(() => next.focus());
    fireEvent.click(next, { detail: 1 });
    expect(next).toBeChecked();
    expect(new FormData(form).get('score')).toBe('1');
    expect(spy.mock.calls).toEqual([[0], [1]]);

    fireEvent.click(next, { detail: 1 });
    expect(new FormData(form).get('score')).toBe('0');
    expect(next).not.toHaveAttribute('data-active');
    expect(screen.getByRole('radio', { name: '0' })).toHaveAttribute('data-active');
  });

  it('requests a change only once when the controlled parent keeps its value', () => {
    const spy = jest.fn();
    render(<Rating allowClear value={2} onChange={spy} />);
    const next = screen.getByRole('radio', { name: '3' });
    fireEvent.click(next);
    expect(spy.mock.calls).toEqual([[3]]);
    expect(screen.getByRole('radio', { name: '2' })).toBeChecked();
    expect(next).not.toBeChecked();
  });

  it('previews an arrow move and commits on Space only once', async () => {
    const spy = jest.fn();
    render(<Rating allowClear defaultValue={2} onChange={spy} />);
    const initial = screen.getByRole('radio', { name: '2' });
    const next = screen.getByRole('radio', { name: '1' });
    initial.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(next).toHaveFocus();
    expect(initial).toBeChecked();
    expect(next).toHaveAttribute('data-active');
    expect(spy).not.toHaveBeenCalled();
    await userEvent.keyboard(' ');
    expect(next).toBeChecked();
    expect(spy.mock.calls).toEqual([[1]]);
  });

  it('forwards a click on a custom symbol to its radio exactly once', () => {
    const onChange = jest.fn();
    const onClick = jest.fn();
    render(
      <Rating
        allowClear
        defaultValue={2}
        onChange={onChange}
        attributes={{ input: { onClick } }}
        fullSymbol={(value) => <span>Full {value}</span>}
      />
    );
    fireEvent.click(screen.getByText('Full 2'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls).toEqual([[0]]);
    expect(screen.getByRole('radio', { name: '0' })).toBeChecked();
  });

  it('does not clear rating when clicking the same value with allowClear=false', async () => {
    const spy = jest.fn();
    render(<Rating allowClear={false} onChange={spy} defaultValue={3} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3');

    await userEvent.click(thirdInput?.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(3);
  });

  it('does not clear rating when clicking different value with allowClear=true', async () => {
    const spy = jest.fn();
    render(<Rating allowClear onChange={spy} defaultValue={3} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const fourthInput = inputs.find((input) => input.value === '4'); // Find input with value 4

    await userEvent.click(fourthInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(4);
  });

  it('allows setting rating from 0 with allowClear=true', async () => {
    const spy = jest.fn();
    render(<Rating allowClear onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const firstInput = inputs.find((input) => input.value === '1'); // Find input with value 1

    await userEvent.click(firstInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(1);
  });

  it('clears rating with fractions when clicking the same value', async () => {
    const spy = jest.fn();
    render(<Rating allowClear fractions={2} onChange={spy} defaultValue={2.5} />);

    const inputs = screen.getAllByRole('radio');
    const targetInput = inputs.find((input) => (input as HTMLInputElement).value === '2.5');

    await userEvent.click(targetInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(0);
  });

  it('sets value on touch tap', () => {
    const spy = jest.fn();
    const { container } = render(<Rating onChange={spy} defaultValue={0} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([250, 10]) });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(3);
  });

  it('clears value on touch tap on the same value with allowClear=true', () => {
    const spy = jest.fn();
    const { container } = render(<Rating allowClear onChange={spy} defaultValue={3} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([250, 10]) });

    expect(spy).toHaveBeenCalledWith(0);
  });

  it('does not change value when the touch moves before it ends', () => {
    const spy = jest.fn();
    const { container } = render(<Rating onChange={spy} defaultValue={0} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchMove(root, { touches: touchList([255, 90]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([255, 90]) });

    expect(spy).not.toHaveBeenCalled();
  });

  it('does not change value when the touch is cancelled', () => {
    const spy = jest.fn();
    const { container } = render(<Rating onChange={spy} defaultValue={0} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchCancel(root, { changedTouches: touchList([250, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([250, 10]) });

    expect(spy).not.toHaveBeenCalled();
  });

  it('does not change value on multi touch gestures', () => {
    const spy = jest.fn();
    const { container } = render(<Rating onChange={spy} defaultValue={0} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([100, 10], [400, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([100, 10]) });

    expect(spy).not.toHaveBeenCalled();
  });

  it('does not change value on touch tap when readOnly', () => {
    const spy = jest.fn();
    const { container } = render(<Rating readOnly onChange={spy} value={2} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([250, 10]) });

    expect(spy).not.toHaveBeenCalled();
  });

  it('ignores the click emulated by the browser after a touch tap', () => {
    const spy = jest.fn();
    const { container } = render(<Rating allowClear onChange={spy} defaultValue={0} />);
    const root = getRoot(container);

    fireEvent.touchStart(root, { touches: touchList([250, 10]) });
    fireEvent.touchEnd(root, { changedTouches: touchList([250, 10]) });

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3');
    fireEvent.click(thirdInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(3);
  });

  it('changes value on Space key press', async () => {
    const spy = jest.fn();
    render(<Rating onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3');

    thirdInput!.focus();
    await userEvent.keyboard(' ');

    expect(spy).toHaveBeenCalledWith(3);
  });

  it('changes value on Enter key press', async () => {
    const spy = jest.fn();
    render(<Rating onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const secondInput = inputs.find((input) => input.value === '2');

    secondInput!.focus();
    await userEvent.keyboard('{Enter}');

    expect(spy).toHaveBeenCalledWith(2);
  });

  it('throws error for fractions less than 1', () => {
    expect(() => render(<Rating fractions={-2} />)).toThrow(/fractions/);
    expect(() => render(<Rating fractions={0} />)).toThrow(/fractions/);
  });

  it('keeps an unnamed empty rating neutral without inventing a score', () => {
    const getSymbolLabel = jest.fn();
    render(<Rating count={0} name="rating" getSymbolLabel={getSymbolLabel} data-testid="rating" />);
    const root = screen.getByTestId('rating');

    expect(root).not.toHaveAttribute('role');
    expect(root).not.toHaveAttribute('aria-label');
    expect(root).toBeEmptyDOMElement();
    expect(getSymbolLabel).not.toHaveBeenCalled();
  });

  it('exposes a named empty rating as a static image and skips it when tabbing', async () => {
    render(
      <>
        <button type="button">Before</button>
        <Rating count={0} aria-label="No reviews" />
        <button type="button">After</button>
      </>
    );

    expect(screen.getByRole('img', { name: 'No reviews' })).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    screen.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
  });

  it('keeps the external label and disabled styles when no items render', () => {
    render(
      <>
        <span id="reviews">No reviews</span>
        <Rating count={0.5} disabled aria-labelledby="reviews" />
      </>
    );

    const root = screen.getByRole('img', { name: 'No reviews' });
    expect(root).toHaveAttribute('data-disabled');
    expect(root).not.toHaveAttribute('aria-disabled');
    expect(root).not.toHaveAttribute('aria-label');
  });

  it('respects root attributes and direct overrides on an empty rating', () => {
    const attributes = { root: { 'aria-label': 'No reviews', 'data-source': 'reviews' } };
    const { rerender } = render(<Rating count={0} attributes={attributes} />);
    const root = screen.getByRole('img', { name: 'No reviews' });
    expect(root).toHaveAttribute('data-source', 'reviews');

    const withRole = { root: { ...attributes.root, role: 'note' } };
    rerender(<Rating count={0} attributes={withRole} />);
    expect(screen.getByRole('note', { name: 'No reviews' })).toBe(root);

    rerender(<Rating count={0} attributes={withRole} role="status" aria-label="Loading" />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBe(root);
  });

  it('restores the radio group and selection on the same root when items return', async () => {
    const ref = createRef<HTMLDivElement>();
    const props = { ref, defaultValue: 1, 'aria-label': 'Product rating' };
    const { rerender } = render(<Rating {...props} count={2} />);
    const root = screen.getByRole('radiogroup', { name: 'Product rating' });

    rerender(<Rating {...props} count={0} />);
    expect(screen.getByRole('img', { name: 'Product rating' })).toBe(root);
    expect(ref.current).toBe(root);
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    rerender(<Rating {...props} count={2} />);
    expect(screen.getByRole('radiogroup', { name: 'Product rating' })).toBe(root);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: '1' })).toBeChecked();

    const second = screen.getByRole('radio', { name: '2' });
    second.focus();
    await userEvent.keyboard('{Enter}');
    expect(second).toBeChecked();
  });

  it('keeps the readOnly score label even with zero items', () => {
    render(<Rating count={0} readOnly value={2} getSymbolLabel={(value) => `${value} stars`} />);
    expect(screen.getByRole('img', { name: '2 stars' })).toBeInTheDocument();
  });

  it('handles decimal precision with fractions', () => {
    const spy = jest.fn();
    render(<Rating fractions={3} onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const oneThirdInput = inputs.find(
      (input) => parseFloat(input.value) > 0.33 && parseFloat(input.value) < 0.34
    );

    expect(oneThirdInput).toBeDefined();
  });

  it('works in controlled mode', async () => {
    const spy = jest.fn();
    const { rerender } = render(<Rating value={2} onChange={spy} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3');

    await userEvent.click(thirdInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(3);

    let checkedInput = inputs.find((input) => input.checked);
    expect(checkedInput?.value).toBe('2');

    rerender(<Rating value={3} onChange={spy} />);
    checkedInput = screen
      .getAllByRole('radio')
      .find((input: any) => input.checked) as HTMLInputElement;
    expect(checkedInput?.value).toBe('3');
  });

  it('works in uncontrolled mode with defaultValue', async () => {
    const spy = jest.fn();
    render(<Rating defaultValue={2} onChange={spy} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const thirdInput = inputs.find((input) => input.value === '3');

    await userEvent.click(thirdInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(3);

    const checkedInput = inputs.find((input) => input.checked);
    expect(checkedInput?.value).toBe('3');
  });

  it('includes value in form submission', () => {
    const handleSubmit = jest.fn((e) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      return formData.get('rating');
    });

    const { container } = render(
      <form onSubmit={handleSubmit}>
        <Rating name="rating" defaultValue={4} />
      </form>
    );

    const form = container.querySelector('form')!;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(handleSubmit).toHaveBeenCalled();
    const result = handleSubmit.mock.results[0].value;
    expect(result).toBe('4');
  });

  it('does not render inputs when readOnly', () => {
    render(<Rating readOnly value={3} />);
    const inputs = screen.queryAllByRole('radio');
    expect(inputs).toHaveLength(0);
  });

  it('renders custom emptySymbol as ReactNode', () => {
    const { container } = render(<Rating emptySymbol={<span data-testid="empty">E</span>} />);
    expect(container.querySelector('[data-testid="empty"]')).toBeInTheDocument();
  });

  it('renders custom fullSymbol as ReactNode', () => {
    const { container } = render(
      <Rating
        fullSymbol={<span data-testid="full">F</span>}
        emptySymbol={<span data-testid="empty">E</span>}
        value={3}
      />
    );
    const groups = container.querySelectorAll('.mantine-Rating-symbolGroup');
    expect(groups[2].querySelector('[data-testid="full"]')).toBeInTheDocument();
    expect(groups[2].querySelector('[data-testid="empty"]')).not.toBeInTheDocument();
    expect(groups[3].querySelector('[data-testid="empty"]')).toBeInTheDocument();
    expect(groups[3].querySelector('[data-testid="full"]')).not.toBeInTheDocument();
  });

  it('calls symbol function with correct value', () => {
    const emptySymbolFn = jest.fn((value) => <span>Empty-{value}</span>);
    const fullSymbolFn = jest.fn((value) => <span>Full-{value}</span>);

    render(<Rating emptySymbol={emptySymbolFn} fullSymbol={fullSymbolFn} value={2} />);

    [1, 2, 3, 4, 5].forEach((value) => {
      expect(fullSymbolFn).toHaveBeenCalledWith(value);
      expect(emptySymbolFn).toHaveBeenCalledWith(value);
    });

    expect(screen.getByText('Full-1')).toBeInTheDocument();
    expect(screen.getByText('Full-2')).toBeInTheDocument();
    expect(screen.getByText('Empty-3')).toBeInTheDocument();
    expect(screen.getByText('Empty-4')).toBeInTheDocument();
    expect(screen.getByText('Empty-5')).toBeInTheDocument();
  });

  it('calls onHover with hovered value on mouse move', () => {
    const spy = jest.fn();
    const { container } = render(<Rating onHover={spy} />);

    const root = container.querySelector<HTMLElement>('[class*="root"]')!;
    jest
      .spyOn(root, 'getBoundingClientRect')
      .mockReturnValue({ left: 0, right: 100, width: 100 } as DOMRect);

    fireEvent.mouseMove(root, { clientX: 50 });
    expect(spy).toHaveBeenLastCalledWith(3);

    fireEvent.mouseMove(root, { clientX: 5 });
    expect(spy).toHaveBeenLastCalledWith(1);
  });

  it('calls onHover with -1 on mouse leave', async () => {
    const spy = jest.fn();
    const { container } = render(<Rating onHover={spy} />);

    const root = container.querySelector('[class*="root"]')!;
    await userEvent.hover(root);
    await userEvent.unhover(root);

    expect(spy).toHaveBeenCalledWith(-1);
  });

  it('calls onChange at the correct time', async () => {
    const spy = jest.fn();
    render(<Rating onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const firstInput = inputs.find((input) => input.value === '1');

    await userEvent.click(firstInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(1);
  });

  it('rounds values correctly with fractions', async () => {
    const spy = jest.fn();
    render(<Rating fractions={2} onChange={spy} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const halfStarInput = inputs.find((input) => input.value === '0.5');

    await userEvent.click(halfStarInput!.nextElementSibling as HTMLElement);

    expect(spy).toHaveBeenCalledWith(0.5);
  });

  it('handles first item with extra fraction (allows 0 rating)', () => {
    render(<Rating fractions={2} defaultValue={0} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const zeroInput = inputs.find((input) => input.value === '0');

    expect(zeroInput).toBeDefined();
  });

  it('uses getSymbolLabel for aria-labels', () => {
    const getSymbolLabel = (value: number) => `${value} stars`;
    render(<Rating getSymbolLabel={getSymbolLabel} />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const firstInput = inputs.find((input) => input.value === '1');

    expect(firstInput?.getAttribute('aria-label')).toBe('1 stars');
  });

  it('uses default aria-label when getSymbolLabel not provided', () => {
    render(<Rating />);

    const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
    const secondInput = inputs.find((input) => input.value === '2');

    expect(secondInput?.getAttribute('aria-label')).toBe('2');
  });

  it('names the radio group with aria-label', () => {
    render(<Rating aria-label="Product rating" />);
    expect(screen.getByRole('radiogroup', { name: 'Product rating' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(6);
  });

  it('exposes current value with role="img" in readOnly mode', () => {
    const { rerender } = render(<Rating readOnly value={3} />);
    expect(screen.getByRole('img', { name: '3' })).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();

    rerender(<Rating readOnly value={2} getSymbolLabel={(value) => `${value} of 5 stars`} />);
    expect(screen.getByRole('img', { name: '2 of 5 stars' })).toBeInTheDocument();
  });

  it('disables inputs and ignores clicks when disabled', async () => {
    const spy = jest.fn();
    const { container } = render(<Rating disabled onChange={spy} />);
    const root = screen.getByRole('radiogroup');
    expect(root).toHaveAttribute('data-disabled');
    expect(root).toHaveAttribute('aria-disabled', 'true');
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());

    fireEvent.click(container.querySelectorAll('label')[2]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('highlights only the selected item with highlightSelectedOnly', () => {
    const { container, rerender } = render(<Rating value={3} highlightSelectedOnly />);
    const getFilled = () =>
      Array.from(container.querySelectorAll('.mantine-Rating-starSymbol')).map((symbol) =>
        symbol.hasAttribute('data-filled')
      );

    expect(getFilled()).toStrictEqual([false, false, false, true, false, false]);
    rerender(<Rating value={3} />);
    expect(getFilled()).toStrictEqual([true, true, true, true, false, false]);
  });
});
