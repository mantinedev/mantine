'use client';

import { useEffect } from 'react';
import { Stack } from '@mantine/core';
import { useForm, type FormErrors } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { wait } from '../../../lib/format';
import { useAppState } from '../../AppState/AppStateProvider';
import { useNavigationGuard } from '../../NavigationGuard/NavigationGuardProvider';
import { PageHeader } from '../../PageHeader/PageHeader';
import { SaveBar } from '../SaveBar';
import { CategoriesSection } from '../sections/CategoriesSection/CategoriesSection';
import { CoverArtSection } from '../sections/CoverArtSection/CoverArtSection';
import { DangerZoneSection } from '../sections/DangerZoneSection/DangerZoneSection';
import { DistributionSection } from '../sections/DistributionSection/DistributionSection';
import { ShowDetailsSection } from '../sections/ShowDetailsSection';
import { TeamSection } from '../sections/TeamSection/TeamSection';
import { WebsiteSection } from '../sections/WebsiteSection/WebsiteSection';
import { SettingsToc, SettingsTocSelect } from '../SettingsToc/SettingsToc';
import { applyValues, toValues, type SettingsValues } from '../types';
import { SETTINGS_RULES } from '../validation';
import classes from './ShowSettingsForm.module.css';

export function ShowSettingsForm({ showId }: { showId: string }) {
  const { getSettings, updateSettings } = useAppState();
  const { setGuard } = useNavigationGuard();
  const form = useForm<SettingsValues>({
    name: 'show-settings',
    initialValues: toValues(getSettings(showId)),
    validate: SETTINGS_RULES,
  });

  useEffect(() => {
    setGuard(() => form.isDirty());
    return () => setGuard(null);
  }, [form, setGuard]);

  const handleSave = async (values: SettingsValues) => {
    await wait(900);
    const saved = { ...values, website: { domain: values.website.domain.trim().toLowerCase() } };
    updateSettings(showId, (settings) => applyValues(settings, saved, Date.now()));
    form.setInitialValues(saved);
    form.setValues(saved);
    form.resetDirty(saved);
    notifications.show({
      color: 'green',
      title: 'Show settings saved',
      message: `Podcast apps pick up the changes to ${values.details.title} within an hour.`,
    });
  };

  const handleErrors = (errors: FormErrors) => {
    const [first] = Object.keys(errors);
    if (first) {
      form.focusInput(first);
    }
  };

  return (
    <div className={classes.layout}>
      <div className={classes.content}>
        <PageHeader
          title="Show settings"
          description="Everything listeners and podcast apps see about the show."
        />
        <SettingsTocSelect />
        <Stack gap="xl" mt="md" className={classes.sections}>
          <ShowDetailsSection form={form} />
          <CoverArtSection form={form} />
          <CategoriesSection form={form} />
          <DistributionSection showId={showId} />
          <WebsiteSection form={form} showId={showId} />
          <TeamSection form={form} showId={showId} />
          <DangerZoneSection form={form} showId={showId} />
        </Stack>
      </div>
      <aside className={classes.aside}>
        <SettingsToc />
      </aside>
      <SaveBar
        form={form}
        onSave={form.onSubmit(handleSave, handleErrors)}
        onDiscard={form.reset}
      />
    </div>
  );
}
