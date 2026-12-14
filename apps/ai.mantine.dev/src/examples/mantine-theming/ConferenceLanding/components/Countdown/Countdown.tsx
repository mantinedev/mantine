import { useCountdown } from '@mantine/hooks';
import { CONFERENCE, SHORT_DATE_LABEL } from '../../data/event';
import classes from './Countdown.module.css';

const pad = (value: number) => String(value).padStart(2, '0');

export function Countdown() {
  const { formatted } = useCountdown({ targetDate: CONFERENCE.keynoteStart });
  const units = [
    { value: String(formatted.days), label: formatted.days === 1 ? 'day' : 'days' },
    { value: pad(formatted.hours), label: 'hours' },
    { value: pad(formatted.minutes), label: 'min' },
    { value: pad(formatted.seconds), label: 'sec' },
  ];

  return (
    <div className={classes.ticketWrap}>
      <div className={classes.ticket}>
        <div className={classes.ticketMain}>
          <div className={classes.kicker}>Northbound {CONFERENCE.year} · Opening keynote</div>
          <div
            className={classes.units}
            role="timer"
            aria-label={`${formatted.days} days and ${formatted.hours} hours until the opening keynote`}
          >
            {units.map((unit) => (
              <div key={unit.label} className={classes.unit} aria-hidden>
                <span className={classes.unitValue}>{unit.value}</span>
                <span className={classes.unitLabel}>{unit.label}</span>
              </div>
            ))}
          </div>
          <div className={classes.route}>
            <span>{SHORT_DATE_LABEL}, 09:15</span>
            <i />
            <span>Main hall</span>
          </div>
        </div>
        <div className={classes.stub} aria-hidden>
          <span className={classes.punch} />
          <span className={classes.barcode} />
        </div>
      </div>
    </div>
  );
}
