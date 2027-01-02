import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { JobApplicationForm } from './JobApplicationForm';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 9, 17, 12), advanceTimers: true });
});

afterEach(() => {
  notifications.clean();
  jest.useRealTimers();
});

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <Notifications />
      <JobApplicationForm />
    </>
  );
  return user;
}

const settle = () => act(async () => {});

async function next(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await settle();
}

async function fillPersonal(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Ada');
  await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Lovelace');
  await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'ada@example.com');
}

async function fillExperience(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: 'Current title' }), 'Engineer');
  await user.type(screen.getByRole('textbox', { name: 'Years of experience' }), '7');
  await user.type(screen.getByRole('textbox', { name: 'Company 1' }), 'Acme');
  await user.type(screen.getByRole('textbox', { name: 'Position title 1' }), 'Engineer');
  await user.click(screen.getByRole('button', { name: 'Years at position 1' }));
  const dialog = screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: '2021' }));
  await user.click(within(dialog).getByRole('button', { name: '2024' }));
  await user.click(within(dialog).getByRole('button', { name: 'Save' }));
}

async function openReview(user: ReturnType<typeof userEvent.setup>) {
  await fillPersonal(user);
  await next(user);
  await fillExperience(user);
  await next(user);
  await user.click(
    within(screen.getByRole('group', { name: 'Earliest start date' })).getByRole('spinbutton', {
      name: 'Day',
    })
  );
  await user.click(screen.getByRole('button', { name: '20 October 2026' }));
  await user.click(screen.getByRole('radio', { name: 'Hybrid' }));
  await next(user);
}

describe('personal step', () => {
  it('shows every required error and focuses the first field on Next', async () => {
    const user = setup();

    await next(user);

    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveFocus();
    expect(screen.getByText('Enter your last name')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
  });

  it('rejects an invalid optional LinkedIn URL', async () => {
    const user = setup();
    await fillPersonal(user);
    await user.type(screen.getByRole('textbox', { name: 'LinkedIn URL' }), 'not-a-url');

    await next(user);

    expect(screen.getByText('Enter a valid URL')).toBeInTheDocument();
  });

  it('does not submit when Enter is pressed before review', async () => {
    const user = setup();
    await fillPersonal(user);

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), '{Enter}');

    expect(screen.getByRole('heading', { name: 'Personal' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveValue('Ada');
    expect(screen.queryByText('Application submitted')).not.toBeInTheDocument();
  });
});

describe('experience step', () => {
  it('requires at least one previous position', async () => {
    const user = setup();
    await fillPersonal(user);
    await next(user);
    await user.click(screen.getByRole('button', { name: 'Remove position 1' }));

    await next(user);

    expect(screen.getByText('Add at least one position')).toBeInTheDocument();
  });

  it('keeps personal values when navigating back', async () => {
    const user = setup();
    await fillPersonal(user);
    await next(user);

    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveValue('Ada');
  });

  it('accepts a position held within one calendar year', async () => {
    const user = setup();
    await fillPersonal(user);
    await next(user);
    await user.type(screen.getByRole('textbox', { name: 'Current title' }), 'Engineer');
    await user.type(screen.getByRole('textbox', { name: 'Years of experience' }), '1');
    await user.type(screen.getByRole('textbox', { name: 'Company 1' }), 'Acme');
    await user.type(screen.getByRole('textbox', { name: 'Position title 1' }), 'Engineer');
    await user.click(screen.getByRole('button', { name: 'Years at position 1' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: '2024' }));
    await user.click(within(dialog).getByRole('button', { name: '2024' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    await next(user);

    expect(screen.getByRole('heading', { name: 'Availability' })).toBeInTheDocument();
  });
});

describe('availability step', () => {
  it('focuses the first radio when work arrangement is the first invalid field', async () => {
    const user = setup();
    await fillPersonal(user);
    await next(user);
    await fillExperience(user);
    await next(user);
    await user.click(
      within(screen.getByRole('group', { name: 'Earliest start date' })).getByRole('spinbutton', {
        name: 'Day',
      })
    );
    await user.click(screen.getByRole('button', { name: '20 October 2026' }));

    await next(user);

    expect(screen.getByText('Choose how you want to work')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Remote' })).toHaveFocus();
  });
});

describe('review step', () => {
  it('shows the filled application without submitting it', async () => {
    const user = setup();
    await openReview(user);

    expect(screen.getByRole('heading', { name: 'Review' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit application' })).toBeInTheDocument();
    expect(screen.queryByText('Application submitted')).not.toBeInTheDocument();
  });

  it('returns to Review from an edited completed step', async () => {
    const user = setup();
    await openReview(user);
    await user.click(screen.getByRole('button', { name: 'Edit personal details' }));

    await user.click(screen.getByRole('button', { name: /Review Final check/ }));

    expect(screen.getByRole('heading', { name: 'Review' })).toBeInTheDocument();
  });

  it('does not skip an invalid completed step when returning to Review', async () => {
    const user = setup();
    await openReview(user);
    await user.click(screen.getByRole('button', { name: 'Edit personal details' }));
    await user.clear(screen.getByRole('textbox', { name: 'First name' }));

    await user.click(screen.getByRole('button', { name: /Review Final check/ }));

    expect(screen.getByRole('heading', { name: 'Personal' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveFocus();
  });
});
