import {
  ManagedOverlayBaseOptions,
  ManagedOverlayHandle,
  useManagedOverlay,
} from '../../../core/ManagedOverlay';
import { modalOutletConfig, ModalProps } from '../Modal';

type ManagedModalProps = Partial<Omit<ModalProps, 'opened' | 'onClose' | 'stackId' | 'id'>>;

export interface UseModalOptions extends ManagedOverlayBaseOptions, ManagedModalProps {}

export type UseModalReturnValue = ManagedOverlayHandle<ManagedModalProps>;

export function useModal(options: UseModalOptions = {}): UseModalReturnValue {
  return useManagedOverlay<ManagedModalProps>(options, modalOutletConfig);
}
