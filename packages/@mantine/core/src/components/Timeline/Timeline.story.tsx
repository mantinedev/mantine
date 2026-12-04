import {
  ChatCircleDotsIcon,
  GitBranchIcon,
  GitCommitIcon,
  GitPullRequestIcon,
} from '@phosphor-icons/react';
import { Text } from '../Text';
import { Timeline } from './Timeline';

export default { title: 'Timeline' };

export function Usage() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1}>
        <Timeline.Item bullet={<GitBranchIcon size={12} />} title="New branch">
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
          <Text size="xs" mt={4}>
            2 hours ago
          </Text>
        </Timeline.Item>

        <Timeline.Item bullet={<GitCommitIcon size={12} />} title="Commits">
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            52 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            34 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review" bullet={<ChatCircleDotsIcon size={12} />}>
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
          <Text size="xs" mt={4}>
            12 minutes ago
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function AutoContrast() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} autoContrast color="lime.3">
        <Timeline.Item bullet={<GitBranchIcon size={12} />} title="New branch">
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
          <Text size="xs" mt={4}>
            2 hours ago
          </Text>
        </Timeline.Item>

        <Timeline.Item color="blue.9" bullet={<GitCommitIcon size={12} />} title="Commits">
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            52 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            34 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review" bullet={<ChatCircleDotsIcon size={12} />}>
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
          <Text size="xs" mt={4}>
            12 minutes ago
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function Unstyled() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} bulletSize={24} lineWidth={2} unstyled>
        <Timeline.Item bullet={<GitBranchIcon size={12} />} title="New branch">
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
          <Text size="xs" mt={4}>
            2 hours ago
          </Text>
        </Timeline.Item>

        <Timeline.Item bullet={<GitCommitIcon size={12} />} title="Commits">
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            52 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            34 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review" bullet={<ChatCircleDotsIcon size={12} />}>
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
          <Text size="xs" mt={4}>
            12 minutes ago
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function WithoutIcons() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} bulletSize={24}>
        <Timeline.Item title="New branch">
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
          <Text size="xs" mt={4}>
            2 hours ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Commits">
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            52 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Pull request" lineVariant="dashed">
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            34 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review">
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
          <Text size="xs" mt={4}>
            12 minutes ago
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function OppositeContent() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} bulletSize={24} lineWidth={2}>
        <Timeline.Item
          bullet={<GitBranchIcon size={12} />}
          title="New branch"
          opposite="2 hours ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
        </Timeline.Item>

        <Timeline.Item
          bullet={<GitCommitIcon size={12} />}
          title="Commits"
          opposite="52 minutes ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
          opposite="34 minutes ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review" bullet={<ChatCircleDotsIcon size={12} />}>
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function OppositeContentAlignRight() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} bulletSize={24} lineWidth={2} align="right">
        <Timeline.Item
          bullet={<GitBranchIcon size={12} />}
          title="New branch"
          opposite="2 hours ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
        </Timeline.Item>

        <Timeline.Item
          bullet={<GitCommitIcon size={12} />}
          title="Commits"
          opposite="52 minutes ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
          opposite="34 minutes ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review" bullet={<ChatCircleDotsIcon size={12} />}>
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function Alternate() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={2} bulletSize={24} lineWidth={2}>
        <Timeline.Item
          bullet={<GitBranchIcon size={12} />}
          title="New branch"
          opposite="2 hours ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
        </Timeline.Item>

        <Timeline.Item
          bullet={<GitCommitIcon size={12} />}
          title="Commits"
          opposite="52 minutes ago"
          alternate
        >
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Pull request"
          bullet={<GitPullRequestIcon size={12} />}
          lineVariant="dashed"
          opposite="34 minutes ago"
        >
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
        </Timeline.Item>

        <Timeline.Item
          title="Code review"
          bullet={<ChatCircleDotsIcon size={12} />}
          opposite="12 minutes ago"
          alternate
        >
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function AlignRight() {
  return (
    <div style={{ margin: 40 }}>
      <Timeline active={1} bulletSize={24} align="right">
        <Timeline.Item title="New branch">
          <Text c="dimmed" size="sm">
            You&apos;ve created new branch{' '}
            <Text variant="link" component="span" inherit>
              fix-notifications
            </Text>{' '}
            from master
          </Text>
          <Text size="xs" mt={4}>
            2 hours ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Commits">
          <Text c="dimmed" size="sm">
            You&apos;ve pushed 23 commits to
            <Text variant="link" component="span" inherit>
              fix-notifications branch
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            52 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Pull request" lineVariant="dashed">
          <Text c="dimmed" size="sm">
            You&apos;ve submitted a pull request
            <Text variant="link" component="span" inherit>
              Fix incorrect notification message (#187)
            </Text>
          </Text>
          <Text size="xs" mt={4}>
            34 minutes ago
          </Text>
        </Timeline.Item>

        <Timeline.Item title="Code review">
          <Text c="dimmed" size="sm">
            <Text variant="link" component="span" inherit>
              Robert Gluesticker
            </Text>{' '}
            left a code review on your pull request
          </Text>
          <Text size="xs" mt={4}>
            12 minutes ago
          </Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

function WrappedItem({ index, children }: { index?: number; children?: React.ReactNode }) {
  return (
    <div>
      <Timeline.Item index={index} title="Wrapped in a div" opposite="52 minutes ago">
        {children}
      </Timeline.Item>
    </div>
  );
}

export function WrappedOppositeItem() {
  return (
    <div style={{ margin: 40, maxWidth: 600 }}>
      <Timeline active={1} bulletSize={24} lineWidth={2}>
        <Timeline.Item title="First" opposite="2 hours ago">
          <Text size="sm">Direct child</Text>
        </Timeline.Item>
        <WrappedItem>
          <Text size="sm">Rendered through a wrapper that adds a div</Text>
        </WrappedItem>
        <Timeline.Item title="Third" opposite="34 minutes ago">
          <Text size="sm">Direct child</Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}

export function NestedTimelineWithOpposite() {
  return (
    <div style={{ margin: 40, maxWidth: 600 }}>
      <Timeline active={1} bulletSize={24} lineWidth={2}>
        <Timeline.Item title="Outer first">
          <Text size="sm">The outer timeline has no opposite content</Text>
        </Timeline.Item>
        <Timeline.Item title="Outer second">
          <Timeline active={0} bulletSize={16} lineWidth={2} mt="md">
            <Timeline.Item title="Inner first" opposite="2 hours ago">
              <Text size="sm">The inner timeline does</Text>
            </Timeline.Item>
            <Timeline.Item title="Inner second" opposite="1 hour ago">
              <Text size="sm">Inner content</Text>
            </Timeline.Item>
          </Timeline>
        </Timeline.Item>
        <Timeline.Item title="Outer third">
          <Text size="sm">The outer layout must stay unchanged</Text>
        </Timeline.Item>
      </Timeline>
    </div>
  );
}
