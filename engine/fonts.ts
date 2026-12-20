import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadPlusJakartaSans } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const spaceGrotesk = loadSpaceGrotesk('normal', {
  weights: ['600', '700'],
  subsets: ['latin'],
});

const plusJakarta = loadPlusJakartaSans('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
});

const jetbrainsMono = loadJetBrainsMono('normal', {
  weights: ['600', '700'],
  subsets: ['latin'],
});

export const FONT_FAMILIES = {
  display: spaceGrotesk.fontFamily,
  body: plusJakarta.fontFamily,
  mono: jetbrainsMono.fontFamily,
};
