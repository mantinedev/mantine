import {
  BoxProps,
  ElementProps,
  factory,
  Factory,
  filterProps,
  MantineRadius,
  MantineTheme,
  Modal,
  ModalProps,
  Popover,
  PopoverProps,
  StylesApiProps,
  UnstyledButton,
  useDropdownPress,
  useMantineTheme,
  useProps,
  useStyles,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { getLabel, ScheduleLabelsOverride } from '../../labels';
import { ScheduleEventData, ScheduleMode } from '../../types';
import { RenderEvent, RenderEventBody, ScheduleEvent } from '../ScheduleEvent/ScheduleEvent';
import classes from './MoreEvents.module.css';

export type MoreEventsDropdownType = 'popover' | 'modal';

export type MoreEventsStylesNames = 'moreEventsButton' | 'moreEventsList' | 'moreEventsDropdown';

export interface MoreEventsProps
  extends BoxProps, StylesApiProps<MoreEventsFactory>, ElementProps<'button'> {
  /** List of events to display */
  events: ScheduleEventData[];

  /** Events count to use for `+X more` label */
  moreEventsCount: number;

  /** Key of `theme.radius` or any valid CSS value to set border-radius @default theme.defaultRadius */
  radius?: MantineRadius;

  /** Title for the Modal component, ignored if `dropdownType` is not 'modal' */
  modalTitle?: string;

  /** Type of dropdown to use for displaying more events @default 'popover' */
  dropdownType?: MoreEventsDropdownType;

  /** Props passed down to `Popover` component */
  popoverProps?: Partial<Omit<PopoverProps, 'children'>>;

  /** Props passed down to `Modal` component */
  modalProps?: Partial<Omit<ModalProps, 'children'>>;

  /** Called when the dropdown is closed */
  onDropdownClose?: () => void;

  /** Function to customize event body, `event` object is passed as first argument */
  renderEventBody?: RenderEventBody;

  /** Function to fully customize event rendering, receives all props that would be passed to the root element including children */
  renderEvent?: RenderEvent;

  /** Labels override */
  labels?: ScheduleLabelsOverride;

  /** Interaction mode: 'default' allows all interactions, 'static' disables event interactions @default default */
  mode?: ScheduleMode;

  /** Called when an event inside the dropdown is clicked */
  onEventClick?: (event: ScheduleEventData, e: React.MouseEvent<HTMLButtonElement>) => void;
}

export type MoreEventsFactory = Factory<{
  props: MoreEventsProps;
  ref: HTMLButtonElement;
  stylesNames: MoreEventsStylesNames;
}>;

const defaultProps = {
  dropdownType: 'popover',
} satisfies Partial<MoreEventsProps>;

interface ResourceContext {
  id: string;
  text: string;
  labelId?: string;
}

function hasCustomDescription(props: object | undefined) {
  return (
    typeof props === 'function' ||
    (props &&
      [
        'aria-label',
        'aria-labelledby',
        'aria-description',
        'aria-describedby',
        'title',
        'role',
        'component',
        'renderRoot',
      ].some((key) => key in props))
  );
}

function getResourceDescriptions(
  context: ResourceContext | undefined,
  props: MoreEventsProps,
  popoverProps: NonNullable<MoreEventsProps['popoverProps']>,
  theme: MantineTheme
) {
  if (!context || props.mode === 'static' || props.dropdownType !== 'popover' || props.disabled) {
    return {};
  }

  const popoverDefaults = theme.components.Popover?.defaultProps;
  if (typeof popoverDefaults === 'function') {
    return {};
  }

  const popover = { ...popoverDefaults, ...filterProps(popoverProps) };
  const target = theme.components.PopoverTarget?.defaultProps;
  const button = theme.components.UnstyledButton?.defaultProps;
  const dropdown = theme.components.PopoverDropdown?.defaultProps;
  const buttonSlot = props.attributes?.moreEventsButton;
  const dropdownSlot = props.attributes?.moreEventsDropdown;
  const dropdownAttributes = popover.attributes?.dropdown;
  const dropdownId = dropdownAttributes?.id ?? dropdownSlot?.id ?? dropdown?.id;
  const ids = [context.labelId, context.id].filter(Boolean);
  if (
    popover.disabled ||
    popover.withRoles === false ||
    (popover.id && ids.includes(popover.id)) ||
    (dropdownId && ids.includes(dropdownId))
  ) {
    return {};
  }

  const buttonAttributes = target?.attributes ?? button?.attributes;
  const describeButton = ![props, buttonSlot, popover, target, button, buttonAttributes?.root].some(
    hasCustomDescription
  );
  const describeDialog = ![dropdown, dropdownSlot, dropdownAttributes].some(hasCustomDescription);
  const describedBy = ids.join(' ');

  return {
    button: describeButton ? { 'aria-describedby': describedBy } : undefined,
    dialog: describeDialog ? { 'aria-describedby': describedBy } : undefined,
  };
}

export function MoreEventsBase({
  __resourceContext,
  __getEventDescription,
  ..._props
}: MoreEventsProps & {
  ref?: React.Ref<HTMLButtonElement>;
  __resourceContext?: ResourceContext;
  __getEventDescription?: (event: ScheduleEventData) => string | undefined;
}) {
  const props = useProps('MoreEvents', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    radius,
    dropdownType,
    events,
    moreEventsCount,
    popoverProps,
    modalProps,
    onDropdownClose,
    children,
    modalTitle,
    renderEventBody,
    renderEvent,
    id,
    labels,
    mode,
    onEventClick,
    ...others
  } = props;
  const resolvedPopoverProps = { id, disabled: dropdownType === 'modal', ...popoverProps };
  const descriptions = getResourceDescriptions(
    __resourceContext,
    props,
    resolvedPopoverProps,
    useMantineTheme()
  );
  const [dropdownOpened, dropdownHandlers] = useDisclosure();

  const getStyles = useStyles<MoreEventsFactory>({
    name: 'MoreEvents',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    rootSelector: 'moreEventsButton',
  });

  const handleClose = () => {
    dropdownHandlers.close();
    onDropdownClose?.();
  };

  const pressProps = useDropdownPress<HTMLButtonElement>({
    targetType: 'button',
    handlers: others,
    capturePointer: true,
    disabled: dropdownType === 'popover' && resolvedPopoverProps.disabled,
    onPress: dropdownHandlers.toggle,
  });

  const getEventDescription =
    mode !== 'static' && !renderEvent && !renderEventBody && __getEventDescription;
  const eventsList = (
    <div {...getStyles('moreEventsList')}>
      {events.map((event) => (
        <ScheduleEvent
          key={event.id}
          radius={radius}
          event={event}
          {...(getEventDescription && { 'aria-description': getEventDescription(event) })}
          size="md"
          renderEventBody={renderEventBody}
          renderEvent={renderEvent}
          mode={mode}
          onClick={onEventClick ? (e) => onEventClick(event, e) : undefined}
        >
          {event.title}
        </ScheduleEvent>
      ))}
    </div>
  );

  return (
    <>
      {__resourceContext && (descriptions.button || descriptions.dialog) && (
        <span hidden id={__resourceContext.id}>
          {__resourceContext.text}
        </span>
      )}
      {dropdownType === 'modal' && (
        <Modal
          opened={dropdownOpened}
          onClose={handleClose}
          unstyled={unstyled}
          radius={radius}
          title={modalTitle}
          {...modalProps}
        >
          {eventsList}
        </Modal>
      )}

      <Popover
        position="bottom-start"
        width={260}
        opened={dropdownOpened}
        trapFocus
        returnFocus={false}
        unstyled={unstyled}
        radius={radius}
        transitionProps={{ transition: 'pop', duration: 120 }}
        offset={-46}
        {...resolvedPopoverProps}
        onChange={(_opened) => {
          if (!_opened) {
            popoverProps?.onChange?.(_opened);
            handleClose();
          }
        }}
      >
        <Popover.Target toggleOnPress={false}>
          <UnstyledButton
            {...descriptions.button}
            {...getStyles('moreEventsButton')}
            mod={{ static: mode === 'static' }}
            {...others}
            {...pressProps}
          >
            {getLabel('moreLabel', labels)(moreEventsCount)}
          </UnstyledButton>
        </Popover.Target>

        <Popover.Dropdown {...descriptions.dialog} {...getStyles('moreEventsDropdown')}>
          {eventsList}
        </Popover.Dropdown>
      </Popover>
    </>
  );
}

export const MoreEvents = factory<MoreEventsFactory>(MoreEventsBase);

MoreEvents.displayName = '@mantine/schedule/MoreEvents';
MoreEvents.classes = classes;
