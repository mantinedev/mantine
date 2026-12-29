import { ExpandCodeControl } from '../CodeHighlightControl/CodeHighlightControl';
import { ExpandIcon } from './ExpandIcon';

interface ExpandCodeButtonProps {
  ref?: React.Ref<HTMLButtonElement>;
  expanded: boolean;
  onExpand: (value: boolean) => void;
  collapseCodeLabel?: string;
  expandCodeLabel?: string;
  controlsId?: string;
}

export function ExpandCodeButton({
  ref,
  expanded,
  onExpand,
  expandCodeLabel = 'Expand code',
  collapseCodeLabel = 'Collapse code',
  controlsId,
}: ExpandCodeButtonProps) {
  return (
    <ExpandCodeControl
      ref={ref}
      onClick={() => onExpand(!expanded)}
      tooltipLabel={expanded ? collapseCodeLabel : expandCodeLabel}
      aria-label={expanded ? collapseCodeLabel : expandCodeLabel}
      aria-expanded={expanded}
      aria-controls={controlsId}
    >
      <ExpandIcon expanded={expanded} />
    </ExpandCodeControl>
  );
}

ExpandCodeButton.displayName = '@mantine/code-highlight/ExpandCodeButton';
