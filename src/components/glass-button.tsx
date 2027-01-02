import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Glass } from '@/components/glass';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type GlassButtonProps = {
  label: string;
  disabled?: boolean;
  /** Shows a spinner next to the label. */
  busy?: boolean;
  onPress: () => void;
};

export function GlassButton({ label, disabled = false, busy = false, onPress }: GlassButtonProps) {
  const theme = useTheme();

  return (
    <Glass style={styles.glass}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled, busy }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}>
        {busy && <ActivityIndicator color={theme.text} />}
        <ThemedText>{label}</ThemedText>
      </Pressable>
    </Glass>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: Spacing.four,
  },
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  dimmed: {
    opacity: 0.5,
  },
});
