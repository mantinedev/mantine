import { List, Stack, Text } from '@mantine/core';
import { CONTACTS } from '../../data/content';

const SAFETY_EMAIL = CONTACTS[2].email;

export function CodeOfConduct() {
  return (
    <Stack gap="md">
      <Text>
        Northbound is for everyone who builds the web. We want the day to be welcoming and safe for
        every attendee, speaker, volunteer and sponsor, whatever their gender, identity, age,
        ability, appearance, background or experience.
      </Text>
      <List spacing="xs">
        <List.Item>
          Be kind, assume good intent and make room for others in conversations.
        </List.Item>
        <List.Item>
          Harassment, intimidation and unwanted attention of any kind are not tolerated.
        </List.Item>
        <List.Item>
          Ask before photographing people. Lanyards with a red clip mean no photos.
        </List.Item>
        <List.Item>Talks, slides and sponsor booths follow the same rules.</List.Item>
      </List>
      <Text>
        If something happens, talk to anyone in a teal Northbound shirt, call the safety team on +47
        22 00 00 00 during the day, or email {SAFETY_EMAIL}. Reports are confidential. Organizers
        may ask anyone who breaks these rules to leave without a refund.
      </Text>
    </Stack>
  );
}
