import { Colors } from '@/constants/theme';

/** The app is always light, whatever the device is set to. */
export function useTheme() {
  return Colors.light;
}
