import type { Href } from 'expo-router';
import type { SymbolViewProps } from 'expo-symbols';

export type Tool = {
  name: string;
  /** iOS uses SF Symbols names; Android and web use Material Symbols names. */
  icon: SymbolViewProps['name'];
  /** Matches the screen's file name: '/pc-files' opens src/app/pc-files.tsx. */
  route: Href;
};

// To add a tool: add an entry here and create its screen file in src/app/.
export const tools: Tool[] = [
  {
    name: 'PC Files',
    icon: { ios: 'desktopcomputer', android: 'computer', web: 'computer' },
    route: '/pc-files',
  },
  {
    name: 'Tip Calculator',
    icon: { ios: 'percent', android: 'percent', web: 'percent' },
    route: '/tip-calculator',
  },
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
