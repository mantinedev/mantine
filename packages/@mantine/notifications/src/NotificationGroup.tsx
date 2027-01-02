import { Component, createRef } from 'react';

interface NotificationGroupProps extends React.ComponentPropsWithoutRef<'div'> {
  children: React.ReactElement<{ in: boolean }>[];
  reflowDuration: number;
  anchor: 'top' | 'bottom';
}

type Positions = Map<HTMLElement, { top: number; exitOffset: number }>;

export class NotificationGroup extends Component<NotificationGroupProps> {
  private group = createRef<HTMLDivElement>();

  getSnapshotBeforeUpdate(previous: NotificationGroupProps): Positions | null {
    const { children, reflowDuration, anchor } = this.props;
    if (
      !this.group.current ||
      !reflowDuration ||
      !children.length ||
      (children.length === previous.children.length &&
        children.every((child, index) => {
          const prev = previous.children[index];
          return child.key === prev.key && child.props.in === prev.props.in;
        }))
    ) {
      return null;
    }

    const groupHeight = this.group.current.clientHeight;
    return new Map(
      Array.from(this.group.current.children, (element) => {
        const node = element as HTMLElement;
        return [
          node,
          {
            top: node.getBoundingClientRect().top,
            exitOffset:
              anchor === 'top' ? node.offsetTop : groupHeight - node.offsetTop - node.offsetHeight,
          },
        ];
      })
    );
  }

  componentDidUpdate(
    previous: NotificationGroupProps,
    _state: unknown,
    positions: Positions | null
  ) {
    const group = this.group.current;
    const { children, reflowDuration } = this.props;
    if (!group || (!positions && !(previous.reflowDuration && !reflowDuration))) {
      return;
    }

    Array.from(group.children).forEach((element, index) => {
      const node = element as HTMLElement;
      const exiting = reflowDuration > 0 && !children[index].props.in;
      if (exiting && !node.hasAttribute('data-reflow-exit')) {
        node.style.setProperty(
          '--notifications-exit-offset',
          `${positions?.get(node)?.exitOffset ?? 0}px`
        );
        node.setAttribute('data-reflow-exit', '');
      } else if (!exiting && node.hasAttribute('data-reflow-exit')) {
        node.removeAttribute('data-reflow-exit');
        node.style.removeProperty('--notifications-exit-offset');
      }
    });

    if (!positions) {
      return;
    }

    const moves = Array.from(positions)
      .filter(([node]) => node.parentElement === this.group.current)
      .map(([node, { top }]) => ({ node, offset: top - node.getBoundingClientRect().top }));

    for (const { node, offset } of moves) {
      if (offset) {
        node.animate?.([{ translate: `0 ${offset}px` }, { translate: '0 0' }], {
          duration: this.props.reflowDuration,
          easing: 'ease',
          composite: 'add',
        });
      }
    }
  }

  render() {
    const { reflowDuration, anchor, ...props } = this.props;
    return <div {...props} ref={this.group} />;
  }
}
