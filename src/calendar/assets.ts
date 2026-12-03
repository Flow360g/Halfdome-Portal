import type { ArtKey, IconName, StreamId } from '../content/agencyCalendar';
import heroArt from '../assets/calendar/art/hero-holiday-lemon.webp';
import { DOME } from '../shell/brand';

const iconFiles = import.meta.glob('../assets/calendar/icons/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const artFiles = import.meta.glob('../assets/calendar/art/*.webp', { eager: true, import: 'default' }) as Record<string, string>;

/** Brand icon colourways: Red is Sequoia, Purple is Camas and Green is White Fir gold. */
export type IconTone = 'red' | 'purple' | 'green';

/**
 * Icons take the colour of their kind of date, so red is kept for days off and the page
 * mixes in lavender and gold. Icons sit on a snow tile, so one colourway works in both themes.
 */
export const STREAM_TONE: Record<StreamId, IconTone> = {
  closures: 'red',
  rhythms: 'purple',
  learning: 'purple',
  culture: 'green',
  industry: 'green',
};

export function iconSrc(name: IconName, tone: IconTone = 'purple'): { light: string; dark: string } {
  const src = iconFiles[`../assets/calendar/icons/${name}-${tone}.webp`];
  return { light: src, dark: src };
}

export function artSrc(key: ArtKey): string {
  return artFiles[`../assets/calendar/art/${key}.webp`];
}

export const HERO_ART = heroArt;
export { DOME };
