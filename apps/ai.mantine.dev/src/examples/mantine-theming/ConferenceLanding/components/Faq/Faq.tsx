import { IconMail, IconPlus } from '@tabler/icons-react';
import { Accordion, Button } from '@mantine/core';
import { FAQ } from '../../data/content';
import { CONFERENCE } from '../../data/event';
import { SectionHead } from '../SectionHead/SectionHead';
import classes from './Faq.module.css';

export function Faq() {
  return (
    <section className={classes.root} id="faq" aria-labelledby="faq-title">
      <div>
        <SectionHead
          id="faq-title"
          kicker="FAQ"
          title="Before you come"
          description="Can’t find your answer? The organizers read every email and usually reply within a day."
        />
        <Button
          component="a"
          href={`mailto:${CONFERENCE.email}`}
          variant="default"
          leftSection={<IconMail size={18} stroke={1.8} />}
          className={classes.contact}
        >
          Contact the organizers
        </Button>
      </div>
      <Accordion defaultValue={FAQ[0].question} chevron={<IconPlus size={15} stroke={1.8} />}>
        {FAQ.map((item) => (
          <Accordion.Item key={item.question} value={item.question}>
            <Accordion.Control>{item.question}</Accordion.Control>
            <Accordion.Panel>{item.answer}</Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </section>
  );
}
