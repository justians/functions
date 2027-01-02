import type { Href } from 'expo-router';
import type { SymbolViewProps } from 'expo-symbols';

export type Tool = {
  name: string;
  /** iOS uses SF Symbols names; Android and web use Material Symbols names. */
  icon: SymbolViewProps['name'];
  /** Matches the screen's file name: '/soundcloud' opens src/app/soundcloud.tsx. */
  route: Href;
};

// To add a tool: add an entry here and create its screen file in src/app/.
export const tools: Tool[] = [
  {
    name: 'SoundCloud to MP3',
    icon: { ios: 'music.note', android: 'music_note', web: 'music_note' },
    route: '/soundcloud',
  },
  {
    name: 'Send to PC',
    icon: { ios: 'paperplane', android: 'send', web: 'send' },
    route: '/send-to-pc',
  },
];
