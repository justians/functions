import { fetch } from 'expo/fetch';

import { saveMp3 } from '@/utils/device-files';

/** Asks the server for a song as a 320 kb/s MP3 and saves it. Returns the file name. */
export async function downloadSoundCloudMp3(link: string, server: string) {
  let response;
  try {
    response = await fetch(`${server}/api/soundcloud?url=${encodeURIComponent(link)}`);
  } catch {
    throw new Error(`Could not reach the server at ${server}.`);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? `The server returned an error (${response.status}).`);
  }

  const encodedName = response.headers.get('Content-Disposition')?.match(/filename\*=UTF-8''(\S+)/);
  const fileName = encodedName ? decodeURIComponent(encodedName[1]) : 'soundcloud.mp3';
  await saveMp3(await response.bytes(), fileName);
  return fileName;
}

/** Turns what someone types, such as "192.168.1.20:8081/", into an origin. */
export function normalizeServerAddress(address: string) {
  const trimmed = address.trim().replace(/\/+$/, '');
  return !trimmed || /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
}
