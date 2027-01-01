import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  type TextInputProps,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { loadServerAddress, saveServerAddress } from '@/utils/device-files';
import { downloadSoundCloudMp3, normalizeServerAddress } from '@/utils/soundcloud';

type Status =
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'done'; fileName: string }
  | { type: 'error'; message: string };

export default function SoundCloudScreen() {
  const theme = useTheme();
  const [link, setLink] = useState('');
  const [address, setAddress] = useState(loadServerAddress);
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  // Set on the web and in development. Installed release builds have no server of their own.
  const knownServer = typeof window === 'undefined' ? undefined : window.location?.origin;
  const needsAddress = typeof window !== 'undefined' && !knownServer;
  const server = knownServer ?? normalizeServerAddress(address);

  const loading = status.type === 'loading';
  const disabled = loading || !link.trim() || !server;

  const download = () => {
    if (disabled) return;
    if (needsAddress) saveServerAddress(address);
    setStatus({ type: 'loading' });
    downloadSoundCloudMp3(link, server).then(
      (fileName) => setStatus({ type: 'done', fileName }),
      (error: Error) => setStatus({ type: 'error', message: error.message })
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled">
      <ThemedText type="smallBold">SoundCloud link</ThemedText>
      <UrlInput
        accessibilityLabel="SoundCloud link"
        placeholder="https://soundcloud.com/artist/song"
        value={link}
        onChangeText={(text) => {
          setLink(text);
          if (!loading) setStatus({ type: 'idle' });
        }}
        onSubmitEditing={download}
        editable={!loading}
      />

      {needsAddress && (
        <>
          <ThemedText type="smallBold">PC address</ThemedText>
          <UrlInput
            accessibilityLabel="PC address"
            placeholder="192.168.1.20:8081"
            value={address}
            onChangeText={setAddress}
            editable={!loading}
          />
          <ThemedText type="small" themeColor="textSecondary">
            Run “npm run server” on your PC and keep both devices on the same Wi-Fi.
          </ThemedText>
        </>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: loading }}
        disabled={disabled}
        onPress={download}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.text },
          (pressed || disabled) && styles.dimmed,
        ]}>
        {loading && <ActivityIndicator color={theme.background} />}
        <ThemedText themeColor="background">{loading ? 'Converting…' : 'Download MP3'}</ThemedText>
      </Pressable>

      <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
        {status.type === 'done'
          ? `Ready: ${status.fileName}`
          : status.type === 'error'
            ? status.message
            : 'Saves a 320 kb/s MP3. Only download songs you have permission to keep.'}
      </ThemedText>
    </ScrollView>
  );
}

function UrlInput(props: TextInputProps) {
  const theme = useTheme();

  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      inputMode="url"
      placeholderTextColor={theme.textSecondary}
      style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    fontSize: 16,
  },
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    marginVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  dimmed: {
    opacity: 0.5,
  },
});
