// The website is served by the same server as the API, so it never needs a saved address.
export function loadServerAddress() {
  return '';
}

export function saveServerAddress(_address: string) {}

export async function saveMp3(bytes: Uint8Array<ArrayBuffer>, fileName: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  // Give the browser time to start reading the blob before releasing it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
