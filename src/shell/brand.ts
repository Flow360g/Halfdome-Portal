import logoLeftLight from '../assets/shell/logo-black-purple-left.webp';
import logoDomeLight from '../assets/shell/logo-black-purple-dome.webp';
import logoRightLight from '../assets/shell/logo-black-purple-right.webp';
import logoLeftDark from '../assets/shell/logo-white-purple-left.webp';
import logoDomeDark from '../assets/shell/logo-white-purple-dome.webp';
import logoRightDark from '../assets/shell/logo-white-purple-right.webp';
import domePurple from '../assets/shell/dome-purple.webp';
import peopleRed from '../assets/shell/people-red.webp';
import peopleGreen from '../assets/shell/people-green.webp';
import calendarRed from '../assets/shell/calendar-red.webp';
import calendarGreen from '../assets/shell/calendar-green.webp';

/**
 * The wordmark in three slices ("halfd", the dome, "me") so the nav can fold it into the dome.
 * The calendar uses the Camas (purple) dome to soften the page; the red and gold slices are kept
 * alongside in src/assets/shell if a page wants them.
 */
export const LOGO = {
  left: { light: logoLeftLight, dark: logoLeftDark },
  dome: { light: logoDomeLight, dark: logoDomeDark },
  right: { light: logoRightLight, dark: logoRightDark },
};

export const DOME = { light: domePurple, dark: domePurple };

export const NAV_ICONS = {
  people: { light: peopleRed, dark: peopleGreen },
  calendar: { light: calendarRed, dark: calendarGreen },
};
