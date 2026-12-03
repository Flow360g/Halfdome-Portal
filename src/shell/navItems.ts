import type { CalendarTarget } from '../calendar/CalendarContext';
import type { IconName } from '../content/agencyCalendar';
import { NAV_ICONS } from './brand';

/**
 * The People hub is hidden for now, so the portal is just the agency calendar.
 * Set this to true to bring back the hub's pages, its nav entry and the footer's help block.
 */
export const SHOW_PEOPLE_HUB = false;

export interface NavItem {
  id: string;
  label: string;
  description: string;
  icon: { light: string; dark: string };
  /** In-app route. */
  to?: string;
  /** Somewhere outside the app, opened in a new tab. */
  href?: string;
  /** Which paths count as this page, for the "you are here" state. */
  matches?: (pathname: string) => boolean;
}

/** The portal's pages. With only the calendar showing, the nav lists the calendar's sections instead. */
const PAGES: NavItem[] = [
  {
    id: 'people',
    label: 'People hub',
    description: 'Policies, pay and leave',
    icon: NAV_ICONS.people,
    to: '/',
    // The hub owns "/" and every topic page under it.
    matches: (path) => path === '/' || path.startsWith('/topics'),
  },
  {
    id: 'calendar',
    label: 'Agency calendar',
    description: 'Dates and rhythms, 2026',
    icon: NAV_ICONS.calendar,
    to: '/calendar',
    matches: (path) => path.startsWith('/calendar'),
  },
];

export const NAV_ITEMS = PAGES.filter((item) => SHOW_PEOPLE_HUB || item.id !== 'people');

export interface SectionLink {
  target: Exclude<CalendarTarget, 'today'>;
  label: string;
  description: string;
  icon: IconName;
}

/** The calendar page's sections, in page order. The nav highlights whichever is on screen. */
export const CALENDAR_SECTIONS: SectionLink[] = [
  { target: 'overview', label: 'Overview', description: 'Today, next day off', icon: 'flag' },
  { target: 'upcoming', label: 'Coming up', description: 'The next two weeks', icon: 'rocket' },
  { target: 'glance', label: 'Year at a glance', description: 'Every week of 2026', icon: 'revenue' },
  { target: 'calendar', label: 'Calendar', description: 'Month, year, agenda', icon: 'calendar' },
  { target: 'guide', label: 'How our year works', description: 'The rhythms explained', icon: 'team' },
];
