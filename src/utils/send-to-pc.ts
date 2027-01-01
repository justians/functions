import { Directory, File, Paths } from 'expo-file-system';
import {
  launchImageLibraryAsync,
  UIImagePickerPreferredAssetRepresentationMode,
} from 'expo-image-picker';

/** iOS ignores a share sheet that opens while a picker is still sliding away. */
const PICKER_CLOSE_MS = 700;

/** Returns a copy that is ready to share, or null if nothing was picked. */
export async function pickPhoto() {
  const { assets } = await launchImageLibraryAsync({
    mediaTypes: ['images', 'videos'],
    // Asks iOS for JPEG and H.264, since Windows can't open HEIC and HEVC without extra codecs.
    preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (!assets) return null;

  // The picker's copy has a random name, so give it back the one it has in Photos.
  const photo = new File(assets[0].uri);
  const named = new File(getOutbox(), assets[0].fileName ?? photo.name);
  await photo.move(named, { overwrite: true });
  await pickerClosed();
  return named;
}

/** Returns a copy that is ready to share, or null if nothing was picked. */
export async function pickFile() {
  const { result: file } = await File.pickFileAsync();
  if (!file) return null;

  // Android's picker returns the original, which can't be shared directly and must not be moved.
  const copy = new File(getOutbox(), file.name);
  await file.copy(copy, { overwrite: true });
  await pickerClosed();
  return copy;
}

function pickerClosed() {
  return new Promise((resolve) => setTimeout(resolve, PICKER_CLOSE_MS));
}

let clearedOutbox = false;

function getOutbox() {
  const outbox = new Directory(Paths.cache, 'send-to-pc');
  // Only clears files from earlier launches, since Tailscale may still be sending newer ones.
  if (!clearedOutbox && outbox.exists) {
    outbox.delete();
  }
  clearedOutbox = true;
  outbox.create({ idempotent: true });
  return outbox;
}
