/// <reference types="node" />

import { spawn } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Runs on the computer hosting the Expo server, which needs yt-dlp and ffmpeg on its PATH.

/** Finds the link inside pasted text, since SoundCloud's share sheet adds words around it. */
const SOUNDCLOUD_LINK = /https?:\/\/(?:[\w-]+\.)?soundcloud\.com\/\S+/i;

/** An error whose message is meant to be shown to the user. */
class DownloadError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export async function GET(request: Request) {
  const text = new URL(request.url).searchParams.get('url') ?? '';
  const link = text.match(SOUNDCLOUD_LINK)?.[0];
  if (!link) {
    return Response.json({ error: 'Enter a link to a SoundCloud song.' }, { status: 400 });
  }

  const directory = await mkdtemp(join(tmpdir(), 'soundcloud-'));
  try {
    const track = await downloadTrack(link, directory);
    const mp3 = await convertToMp3(track, directory);
    return new Response(new Uint8Array(mp3), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(mp3.byteLength),
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeFileName(track.title)}`,
      },
    });
  } catch (error) {
    if (error instanceof DownloadError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: 'The song could not be converted.' }, { status: 500 });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

type Track = { title: string; uploader: string; filepath: string };

async function downloadTrack(link: string, directory: string): Promise<Track> {
  const { code, stdout, stderr } = await run('yt-dlp', [
    '--ignore-config',
    '--no-progress',
    ...['--concurrent-fragments', '4'],
    // Only accept single songs: skip anything that comes from a playlist, album or profile.
    ...['--playlist-items', '1', '--match-filters', '!playlist_id'],
    // Some songs only offer a 30-second preview. Fail instead of saving that.
    ...['--format', 'bestaudio[format_id!*=preview]'],
    ...['--write-thumbnail', '--convert-thumbnails', 'jpg'],
    ...['--paths', directory, '--output', 'audio.%(ext)s', '--output', 'thumbnail:cover.%(ext)s'],
    ...['--print', 'after_move:%(.{title,uploader,filepath})j'],
    '--',
    link,
  ]);

  if (code !== 0) {
    if (/DRM|Requested format is not available/i.test(stderr)) {
      throw new DownloadError('SoundCloud only offers a protected or preview version of this song.', 422);
    }
    if (/HTTP Error 404/i.test(stderr)) {
      throw new DownloadError('That song was not found. It may be private or deleted.', 404);
    }
    console.error(stderr);
    throw new DownloadError('The song could not be downloaded from SoundCloud.', 502);
  }
  if (!stdout.trim()) {
    throw new DownloadError('That link is not a single song. Playlists are not supported.', 422);
  }
  return JSON.parse(stdout);
}

async function convertToMp3(track: Track, directory: string) {
  const hasCover = (await readdir(directory)).includes('cover.jpg');
  const output = join(directory, 'output.mp3');

  const { code, stderr } = await run('ffmpeg', [
    ...['-v', 'error', '-i', track.filepath],
    ...(hasCover ? ['-i', join(directory, 'cover.jpg')] : []),
    ...['-map', '0:a:0'],
    ...(hasCover ? ['-map', '1:v:0', '-c:v', 'copy', '-disposition:v', 'attached_pic'] : []),
    // Constant 320 kb/s is the highest MP3 bitrate. It needs a sample rate of 32 kHz or more.
    ...['-c:a', 'libmp3lame', '-b:a', '320k', '-ar', '44100'],
    ...['-map_metadata', '-1', '-id3v2_version', '3'],
    ...['-metadata', `title=${track.title}`, '-metadata', `artist=${track.uploader}`],
    output,
  ]);
  if (code !== 0) {
    throw new Error(`ffmpeg failed: ${stderr}`);
  }
  return readFile(output);
}

function run(command: string, args: string[]) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => (stdout += chunk));
    child.stderr.setEncoding('utf8').on('data', (chunk) => (stderr += chunk));
    child.on('error', (error: NodeJS.ErrnoException) =>
      reject(
        error.code === 'ENOENT'
          ? new DownloadError(`${command} is not installed on the computer running the server.`, 500)
          : error
      )
    );
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

/** Drops characters that Windows, iOS or Android reject, then encodes the name for a header. */
function encodeFileName(title: string) {
  const safe = title.replace(/[\\/:*?"<>|\p{Cc}]/gu, ' ').replace(/\s+/g, ' ');
  // File systems allow 255 bytes, and one character can take four.
  const short = [...safe].slice(0, 60).join('').replace(/^[. ]+|[. ]+$/g, '');
  return encodeURIComponent(`${short || 'soundcloud'}.mp3`).replace(
    /['()]/g,
    (character) => `%${character.charCodeAt(0).toString(16)}`
  );
}
