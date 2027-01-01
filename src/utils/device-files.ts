import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

const serverAddressFile = new File(Paths.document, 'server-address.txt');

export function loadServerAddress() {
  return serverAddressFile.exists ? serverAddressFile.textSync() : '';
}

export function saveServerAddress(address: string) {
  serverAddressFile.writeSync(address);
}

/** Opens the share sheet, where the user picks "Save to Files" or another app. */
export async function saveMp3(bytes: Uint8Array<ArrayBuffer>, fileName: string) {
  const file = new File(Paths.cache, fileName);
  try {
    await file.write(bytes);
    await shareAsync(file.uri, { mimeType: 'audio/mpeg', UTI: 'public.mp3' });
  } finally {
    // Android's share sheet returns before the receiving app has read the file, so leave it there.
    if (process.env.EXPO_OS === 'ios' && file.exists) {
      file.delete();
    }
  }
}
