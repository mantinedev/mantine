import { Button, Group, Modal, Select, Stack, Textarea, TextInput } from '@mantine/core';
import { CURRENT_USER, type Task } from './data';

interface NewTaskModalProps {
  opened: boolean;
  onClose: () => void;
  onCreate: (task: Pick<Task, 'title' | 'project' | 'assignee' | 'description'>) => void;
}

export function NewTaskModal({ opened, onClose, onCreate }: NewTaskModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="New task">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const field = (name: string) => String(data.get(name) ?? '').trim();
          onCreate({
            title: field('title'),
            project: field('project'),
            assignee: field('assignee') || 'Unassigned',
            description: field('description'),
          });
          onClose();
        }}
      >
        <Stack gap="md">
          <TextInput
            name="title"
            label="Title"
            placeholder="What needs to be done?"
            required
            pattern=".*\S.*"
            data-autofocus
          />
          <Group grow>
            <Select
              label="Project"
              name="project"
              data={['Billing', 'Auth', 'Reports', 'Growth']}
              defaultValue="Billing"
              allowDeselect={false}
            />
            <Select
              label="Assignee"
              name="assignee"
              data={[CURRENT_USER, 'Maya Chen', 'Leo Martins', 'Priya Nair']}
              placeholder="Unassigned"
              clearable
            />
          </Group>
          <Textarea name="description" label="Description" autosize minRows={3} />
          <Group justify="flex-end" gap="xs">
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create task</Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
