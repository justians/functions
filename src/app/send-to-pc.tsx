import type { File } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { pickFile, pickPhoto } from '@/utils/send-to-pc';

// Tailscale does the sending, through the share sheet. It encrypts files from device to device and
// falls back to its own relays on networks that block peer-to-peer traffic, such as eduroam.

export default function SendToPcScreen() {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async (pick: () => Promise<File | null>) => {
    setBusy(true);
    setError('');
    try {
      const file = await pick().finally(() => setBusy(false));
      if (file) await shareAsync(file.uri);
    } catch (reason) {
      setError((reason as Error).message);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      {process.env.EXPO_OS === 'web' ? (
        <ThemedText>Open this tool on your iPhone.</ThemedText>
      ) : (
        <>
          <ThemedText>
            Choose something to send, then tap Tailscale and your PC. It arrives in the PC’s
            Downloads folder.
          </ThemedText>
          <Button label="Photo or video" disabled={busy} onPress={() => send(pickPhoto)} />
          <Button label="File" disabled={busy} onPress={() => send(pickFile)} />
          {error !== '' && <ThemedText accessibilityLiveRegion="polite">{error}</ThemedText>}
        </>
      )}

      <ThemedText type="small" themeColor="textSecondary">
        First time? Install Tailscale on both devices, sign in with the same account, and turn on
        Send Files in its admin settings.
      </ThemedText>
      <ExternalLink href="https://tailscale.com/kb/1106/taildrop">
        <ThemedText type="linkPrimary">Setup guide</ThemedText>
      </ExternalLink>
    </ScrollView>
  );
}

type ButtonProps = { label: string; disabled: boolean; onPress: () => void };

function Button({ label, disabled, onPress }: ButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.text },
        (pressed || disabled) && styles.dimmed,
      ]}>
      <ThemedText themeColor="background">{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.three,
  },
  dimmed: {
    opacity: 0.5,
  },
});
