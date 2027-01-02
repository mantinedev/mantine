import {
  Accept,
  DropEvent,
  DropzoneOptions,
  FileError,
  FileRejection,
  FileWithPath,
  useDropzone,
} from 'react-dropzone';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  LoaderProps,
  LoadingOverlay,
  MantineColor,
  MantineRadius,
  Progress,
  ProgressProps,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import { assignRef, useMergedRef } from '@mantine/hooks';
import { DropzoneProvider } from './Dropzone.context';
import type {
  DropzoneFullScreenFactory,
  DropzoneFullScreenProps,
  DropzoneFullScreenStylesNames,
  DropzoneFullScreenType,
} from './DropzoneFullScreen';
import { DropzoneAccept, DropzoneIdle, DropzoneReject, DropzoneUploading } from './DropzoneStatus';
import classes from './Dropzone.module.css';

/**
 * `FileWithPath` declares `path` and `relativePath` as required, and `onDrop`/`onReject` are
 * typed with it. The default aggregator always sets both, but a custom `getFilesFromEvent`
 * may return plain `File` objects, which would make those types a lie at runtime. Custom
 * aggregator results are normalized here using the same convention as `file-selector`, so the
 * files handed to the callbacks always match their type.
 */
function toFileWithPath(file: File) {
  const target = file as FileWithPath & { path?: string; relativePath?: string };
  const { webkitRelativePath } = file;
  const path =
    typeof webkitRelativePath === 'string' && webkitRelativePath.length > 0
      ? webkitRelativePath
      : `./${file.name}`;

  if (typeof target.path !== 'string') {
    Object.defineProperty(file, 'path', { value: path, writable: false, configurable: true });
  }

  if (typeof target.relativePath !== 'string') {
    Object.defineProperty(file, 'relativePath', {
      value: path,
      writable: false,
      configurable: true,
    });
  }

  return file;
}

function withNormalizedPaths(
  getFilesFromEvent: NonNullable<DropzoneProps['getFilesFromEvent']>
): NonNullable<DropzoneProps['getFilesFromEvent']> {
  return async (event) => {
    const files = await getFilesFromEvent(event);
    return files.map((file) => (file instanceof File ? toFileWithPath(file) : file));
  };
}

export type DropzoneStylesNames = 'root' | 'inner' | 'progressWrapper' | 'progress';
export type DropzoneVariant = 'filled' | 'light';
export type DropzoneCssVariables = {
  root:
    | '--dropzone-radius'
    | '--dropzone-accept-color'
    | '--dropzone-accept-bg'
    | '--dropzone-reject-color'
    | '--dropzone-reject-bg';
};

export interface DropzoneProps
  extends BoxProps, StylesApiProps<DropzoneFactory>, ElementProps<'div', 'onDrop'> {
  /** Key of `theme.colors` or any valid CSS color to set colors of `Dropzone.Accept` @default theme.primaryColor @category appearance */
  acceptColor?: MantineColor;

  /** Key of `theme.colors` or any valid CSS color to set colors of `Dropzone.Reject` @default 'red' @category appearance */
  rejectColor?: MantineColor;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius`, numbers are converted to rem @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** Determines whether files capturing should be disabled @default false @category behavior */
  disabled?: boolean;

  /** Called when any files are dropped to the dropzone @category behavior */
  onDropAny?: (files: FileWithPath[], fileRejections: FileRejection[]) => void;

  /** Called when valid files are dropped to the dropzone @category behavior */
  onDrop: (files: FileWithPath[]) => void;

  /** Called when dropped files do not meet file restrictions @category behavior */
  onReject?: (fileRejections: FileRejection[]) => void;

  /** Determines whether a loading overlay should be displayed over the dropzone @default false @category behavior */
  loading?: boolean;

  /** Upload progress in 0–100 range. When set, the dropzone is disabled, displays `Dropzone.Uploading` instead of `Dropzone.Idle` and renders a progress bar along its bottom edge @category behavior */
  progress?: number;

  /** Mime types of the files that dropzone can accept. By default, dropzone accepts all file types. @category behavior */
  accept?: Accept | string[];

  /** A ref function which when called opens the file system file picker */
  openRef?: React.Ref<() => void | undefined>;

  /** Determines whether multiple files can be dropped to the dropzone or selected from file system picker @default true @category state */
  multiple?: boolean;

  /** Maximum file size in bytes @category behavior */
  maxSize?: number;

  /** Name of the form control. Submitted with the form as part of a name/value pair. */
  name?: string;

  /** Maximum number of files that can be picked at once, files over the limit are rejected @category behavior */
  maxFiles?: number;

  /** Set to autofocus the root element @category behavior */
  autoFocus?: boolean | undefined;

  /** If `false`, disables click to open the native file selection dialog @category behavior */
  activateOnClick?: boolean;

  /** If `false`, disables drag 'n' drop @category behavior */
  activateOnDrag?: boolean;

  /** If `false`, disables Space/Enter to open the native file selection dialog. Note that it also stops tracking the focus state. @category behavior */
  activateOnKeyboard?: boolean;

  /** If `false`, stops drag event propagation to parents @category behavior */
  dragEventsBubbling?: boolean;

  /** Called when the `dragenter` event occurs @category behavior */
  onDragEnter?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when the `dragleave` event occurs @category behavior */
  onDragLeave?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when the `dragover` event occurs @category behavior */
  onDragOver?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when user closes the file selection dialog with no selection @category behavior */
  onFileDialogCancel?: () => void;

  /** Called when user opens the file selection dialog @category behavior */
  onFileDialogOpen?: () => void;

  /** If `false`, allow dropped items to take over the current browser window @category behavior */
  preventDropOnDocument?: boolean;

  /** Set to true to use the File System Access API to open the file picker instead of using an `input type="file"` click event @default false @category behavior */
  useFsAccessApi?: boolean;

  /** Use this to provide a custom file aggregator @category behavior */
  getFilesFromEvent?: (
    event: DropEvent | FileSystemFileHandle[]
  ) => Promise<Array<File | DataTransferItem>>;

  /** Custom validation function. It must return null if there's no errors. @category behavior */
  validator?: <T extends File>(file: T) => FileError | FileError[] | null;

  /** Determines whether pointer events should be enabled on the inner element @default false @category behavior */
  enablePointerEvents?: boolean;

  /** Props passed down to the Loader component */
  loaderProps?: LoaderProps;

  /** Props passed down to the Progress component displayed when `progress` is set */
  progressProps?: Omit<ProgressProps, 'value'>;

  /** Props passed down to the internal Input component */
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

export type DropzoneFactory = Factory<{
  props: DropzoneProps;
  ref: HTMLDivElement;
  stylesNames: DropzoneStylesNames;
  vars: DropzoneCssVariables;
  staticComponents: {
    Accept: typeof DropzoneAccept;
    Idle: typeof DropzoneIdle;
    Reject: typeof DropzoneReject;
    Uploading: typeof DropzoneUploading;
    FullScreen: DropzoneFullScreenType;
  };
}>;

const defaultProps = {
  multiple: true,
  maxSize: Infinity,
  activateOnClick: true,
  activateOnDrag: true,
  dragEventsBubbling: true,
  activateOnKeyboard: true,
  useFsAccessApi: false,
  variant: 'light',
  rejectColor: 'red',
} satisfies Partial<DropzoneProps>;

const varsResolver = createVarsResolver<DropzoneFactory>(
  (theme, { radius, variant, acceptColor, rejectColor }) => {
    const acceptColors = theme.variantColorResolver({
      color: acceptColor || theme.primaryColor,
      theme,
      variant: variant!,
    });

    const rejectColors = theme.variantColorResolver({
      color: rejectColor || 'red',
      theme,
      variant: variant!,
    });

    return {
      root: {
        '--dropzone-radius': getRadius(radius),
        '--dropzone-accept-color': acceptColors.color,
        '--dropzone-accept-bg': acceptColors.background,
        '--dropzone-reject-color': rejectColors.color,
        '--dropzone-reject-bg': rejectColors.background,
      },
    };
  }
);

export const Dropzone = factory<DropzoneFactory>((_props) => {
  const props = useProps('Dropzone', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    radius,
    disabled,
    loading,
    progress,
    progressProps,
    multiple,
    maxSize,
    accept,
    children,
    onDropAny,
    onDrop,
    onReject,
    openRef,
    name,
    maxFiles,
    autoFocus,
    activateOnClick,
    activateOnDrag,
    dragEventsBubbling,
    activateOnKeyboard,
    onDragEnter,
    onDragLeave,
    onDragOver,
    onFileDialogCancel,
    onFileDialogOpen,
    preventDropOnDocument,
    useFsAccessApi,
    getFilesFromEvent,
    validator,
    rejectColor,
    acceptColor,
    enablePointerEvents,
    loaderProps,
    inputProps,
    mod,
    attributes,
    ref,
    role,
    ...others
  } = props;

  const getStyles = useStyles<DropzoneFactory>({
    name: 'Dropzone',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const isUploading = typeof progress === 'number';

  const { getRootProps, getInputProps, isDragAccept, isDragReject, isDragActive, open, rootRef } =
    useDropzone({
      onDrop: onDropAny as DropzoneOptions['onDrop'],
      onDropAccepted: onDrop as DropzoneOptions['onDropAccepted'],
      onDropRejected: onReject,
      disabled: disabled || loading || isUploading,
      accept: Array.isArray(accept) ? accept.reduce((r, key) => ({ ...r, [key]: [] }), {}) : accept,
      multiple,
      maxSize,
      maxFiles,
      autoFocus,
      noClick: !activateOnClick,
      noDrag: !activateOnDrag,
      noDragEventsBubbling: !dragEventsBubbling,
      noKeyboard: !activateOnKeyboard,
      onDragEnter,
      onDragLeave,
      onDragOver,
      onFileDialogCancel,
      onFileDialogOpen,
      preventDropOnDocument,
      useFsAccessApi,
      validator,
      ...(getFilesFromEvent ? { getFilesFromEvent: withNormalizedPaths(getFilesFromEvent) } : null),
    });

  assignRef(openRef, open);
  const mergedRef = useMergedRef(ref, rootRef);
  const rootRole = role ?? (activateOnKeyboard && activateOnClick ? 'button' : undefined);

  const isAccepted = isDragActive && isDragAccept;
  const isRejected = isDragActive && isDragReject;
  const isIdle = !isAccepted && !isRejected && !isUploading;

  return (
    <DropzoneProvider
      value={{ accept: isAccepted, reject: isRejected, idle: isIdle, uploading: isUploading }}
    >
      <Box
        {...getRootProps({
          ...others,
          role: rootRole,
          ref: mergedRef,
        })}
        {...getStyles('root', { focusable: true })}
        aria-busy={loading || isUploading || undefined}
        mod={[
          {
            accept: isAccepted,
            reject: isRejected,
            idle: isIdle,
            disabled,
            loading,
            uploading: isUploading,
            'activate-on-click': activateOnClick,
          },
          mod,
        ]}
      >
        <LoadingOverlay
          visible={loading}
          overlayProps={{ radius }}
          unstyled={unstyled}
          loaderProps={loaderProps}
        />
        <input
          {...getInputProps({
            'aria-hidden': rootRole === 'button' || undefined,
            ...inputProps,
          })}
          name={name}
        />
        <div {...getStyles('inner')} data-enable-pointer-events={enablePointerEvents || undefined}>
          {children}
        </div>
        {isUploading && (
          <div {...getStyles('progressWrapper')}>
            <Progress
              size={4}
              radius={0}
              unstyled={unstyled}
              {...progressProps}
              {...getStyles('progress', {
                className: progressProps?.className,
                style: progressProps?.style,
              })}
              value={progress}
            />
          </div>
        )}
      </Box>
    </DropzoneProvider>
  );
});

Dropzone.classes = classes;
Dropzone.varsResolver = varsResolver;
Dropzone.displayName = '@mantine/dropzone/Dropzone';
Dropzone.Accept = DropzoneAccept;
Dropzone.Idle = DropzoneIdle;
Dropzone.Reject = DropzoneReject;
Dropzone.Uploading = DropzoneUploading;

export namespace Dropzone {
  export type Props = DropzoneProps;
  export type StylesNames = DropzoneStylesNames;
  export type CssVariables = DropzoneCssVariables;
  export type Factory = DropzoneFactory;

  export namespace FullScreen {
    export type Props = DropzoneFullScreenProps;
    export type StylesNames = DropzoneFullScreenStylesNames;
    export type Factory = DropzoneFullScreenFactory;
  }
}
