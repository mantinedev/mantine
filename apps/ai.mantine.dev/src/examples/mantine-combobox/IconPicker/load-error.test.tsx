import { render, screen, userEvent } from '@test-utils';
import { ProjectIconSettings } from './IconPicker';

jest.mock('@tabler/icons-react', () => {
  throw new Error('Icon chunk unavailable');
});

it('offers a retry instead of loading forever when icons cannot be downloaded', async () => {
  const user = userEvent.setup();
  render(<ProjectIconSettings />);
  await user.click(screen.getByRole('textbox', { name: 'Project icon' }));
  expect(await screen.findByText('Could not load icons.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
});
