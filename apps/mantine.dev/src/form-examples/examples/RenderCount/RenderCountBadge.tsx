import { Component } from 'react';
import { Badge } from '@mantine/core';

interface RenderCountBadgeProps {
  label: string;
}

export class RenderCountBadge extends Component<RenderCountBadgeProps> {
  state = { renders: 0 };

  static getDerivedStateFromProps(_: RenderCountBadgeProps, state: { renders: number }) {
    return { renders: state.renders + 1 };
  }

  render() {
    return (
      <Badge>
        {this.props.label}: {this.state.renders}
      </Badge>
    );
  }
}
