import {
  ManagedOverlayBaseOptions,
  ManagedOverlayHandle,
  useManagedOverlay,
} from '../../../core/ManagedOverlay';
import { drawerOutletConfig, DrawerProps } from '../Drawer';

type ManagedDrawerProps = Partial<Omit<DrawerProps, 'opened' | 'onClose' | 'stackId' | 'id'>>;

export interface UseDrawerOptions extends ManagedOverlayBaseOptions, ManagedDrawerProps {}

export type UseDrawerReturnValue = ManagedOverlayHandle<ManagedDrawerProps>;

export function useDrawer(options: UseDrawerOptions = {}): UseDrawerReturnValue {
  return useManagedOverlay<ManagedDrawerProps>(options, drawerOutletConfig);
}
