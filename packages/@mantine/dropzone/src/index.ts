import {
  Dropzone as _Dropzone,
  type DropzoneCssVariables,
  type DropzoneFactory,
  type DropzoneProps,
  type DropzoneStylesNames,
  type DropzoneVariant,
} from './Dropzone.js';
import {
  DropzoneFullScreen,
  type DropzoneFullScreenFactory,
  type DropzoneFullScreenProps,
  type DropzoneFullScreenStylesNames,
} from './DropzoneFullScreen.js';
import type {
  DropzoneAcceptProps,
  DropzoneIdleProps,
  DropzoneRejectProps,
  DropzoneUploadingProps,
} from './DropzoneStatus.js';

_Dropzone.FullScreen = DropzoneFullScreen;
export const Dropzone = _Dropzone;

export { ErrorCode, type FileRejection, type FileWithPath } from 'react-dropzone';
export { DropzoneFullScreen };
export {
  DropzoneAccept,
  DropzoneIdle,
  DropzoneReject,
  DropzoneUploading,
} from './DropzoneStatus.js';
export * from './mime-types.js';

export type {
  DropzoneProps,
  DropzoneStylesNames,
  DropzoneCssVariables,
  DropzoneFactory,
  DropzoneVariant,
  DropzoneFullScreenProps,
  DropzoneFullScreenStylesNames,
  DropzoneFullScreenFactory,
  DropzoneAcceptProps,
  DropzoneRejectProps,
  DropzoneIdleProps,
  DropzoneUploadingProps,
};
