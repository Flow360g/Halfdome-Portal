import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { STREAMS } from '../content/agencyCalendar';
import { iconSrc } from '../calendar/assets';
import { useCalendarControls } from '../calendar/CalendarContext';
import { fmtMedium, isoWeek, localToday, parts, dayOf, trimester } from '../calendar/dates';
import { ITEMS } from '../calendar/model';
import { StreamDot } from '../calendar/StreamDot';
import { DOME, LOGO } from './brand';
import { CALENDAR_SECTIONS, NAV_ITEMS, type NavItem, type SectionLink } from './navItems';
import { ThemeImg } from './ThemeImg';

interface Props {
  collapsed: boolean;
  onToggle?: () => void;
  onClose?: () => void;
  /** Called after a nav link is used, so the phone drawer can close. */
  onNavigate?: () => void;
  mode: 'rail' | 'drawer';
}

const STREAM_COUNTS = Object.fromEntries(STREAMS.map((s) => [s.id, ITEMS.filter((i) => i.stream === s.id).length]));

export function SideNav({ collapsed, onToggle, onClose, onNavigate, mode }: Props) {
  const isCollapsed = mode === 'rail' && collapsed;
  const { go } = useCalendarControls();
  return (
    <nav className="sidenav" data-collapsed={isCollapsed} data-mode={mode} aria-label="Agency calendar">
      <div className="sidenav__brand">
        <Link
          to="/calendar"
          className="brandmark"
          aria-label="Half Dome agency calendar, back to the top"
          onClick={() => {
            go('overview');
            onNavigate?.();
          }}
        >
          <span className="brandmark__logo" aria-hidden="true">
            <span className="brandmark__part brandmark__part--left">
              <ThemeImg light={LOGO.left.light} dark={LOGO.left.dark} />
            </span>
            <span className="brandmark__part brandmark__part--dome">
              <ThemeImg light={LOGO.dome.light} dark={LOGO.dome.dark} />
            </span>
            <span className="brandmark__part brandmark__part--right">
              <ThemeImg light={LOGO.right.light} dark={LOGO.right.dark} />
            </span>
          </span>
        </Link>
        {mode === 'drawer' && (
          <button type="button" className="sidenav__close" onClick={onClose} aria-label="Close menu">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <div className="sidenav__body">
        {/* Only shown when the portal has more than one page (the People hub is hidden for now). */}
        {NAV_ITEMS.length > 1 && (
          <>
            <p className="sidenav__label">Portal</p>
            <ul className="sidenav__list sidenav__list--pages">
              {NAV_ITEMS.map((item, i) => (
                <li key={item.id} style={{ '--i': i } as CSSProperties}>
                  <PageEntry item={item} collapsed={isCollapsed} />
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="sidenav__label">Agency calendar</p>
        <SectionList collapsed={isCollapsed} onNavigate={onNavigate} />

        <FilterList collapsed={isCollapsed} onNavigate={onNavigate} />
      </div>

      <TodayCard collapsed={isCollapsed} onNavigate={onNavigate} />

      {mode === 'rail' && (
        <button
          type="button"
          className="sidenav__toggle"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          data-tip={collapsed ? 'Expand menu  [' : undefined}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16M4 12h10M4 19h16" />
            <path className="sidenav__toggle-chevron" d="M20 9l-3 3 3 3" />
          </svg>
          <span className="sidenav__toggle-text">Collapse menu</span>
          <kbd className="sidenav__kbd">[</kbd>
        </button>
      )}
    </nav>
  );
}

/** Which calendar section is on screen: the one crossing a band a third of the way down. */
function useActiveSection(): SectionLink['target'] {
  const { pathname } = useLocation();
  const [active, setActive] = useState<SectionLink['target']>('overview');
  useEffect(() => {
    if (!pathname.startsWith('/calendar') || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id as SectionLink['target']);
      },
      { rootMargin: '-30% 0px -65% 0px' },
    );
    CALENDAR_SECTIONS.forEach((s) => {
      const el = document.getElementById(s.target);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);
  return active;
}

function SectionList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { go } = useCalendarControls();
  const active = useActiveSection();
  const list = useRef<HTMLUListElement>(null);
  const [spy, setSpy] = useState<{ y: number; h: number } | null>(null);

  // One highlight that slides to the section on screen, carrying the dome with it.
  useLayoutEffect(() => {
    const index = CALENDAR_SECTIONS.findIndex((s) => s.target === active);
    const li = list.current?.children[index] as HTMLElement | undefined;
    if (li) setSpy({ y: li.offsetTop, h: li.offsetHeight });
  }, [active, collapsed]);

  return (
    <ul className="sidenav__list sidenav__list--sections" ref={list}>
      {CALENDAR_SECTIONS.map((section, i) => {
        const icon = iconSrc(section.icon, 'purple');
        const current = section.target === active;
        return (
          <li key={section.target} style={{ '--i': i } as CSSProperties}>
            <Link
              to="/calendar"
              className={current ? 'navitem active' : 'navitem'}
              aria-current={current ? 'location' : undefined}
              aria-label={collapsed ? section.label : undefined}
              data-tip={collapsed ? section.label : undefined}
              onClick={() => {
                go(section.target);
                onNavigate?.();
              }}
            >
              <span className="navitem__icon">
                <ThemeImg light={icon.light} dark={icon.dark} width={48} height={48} />
              </span>
              <span className="navitem__text">
                <span className="navitem__label">{section.label}</span>
                <span className="navitem__meta">{section.description}</span>
              </span>
            </Link>
          </li>
        );
      })}
      {spy && (
        <li
          className="navspy"
          aria-hidden="true"
          style={{ transform: `translateY(${spy.y}px)`, height: spy.h } as CSSProperties}
        >
          {/* Keyed so the dome does a little landing each time it moves. */}
          <span className="navspy__here" key={active}>
            <ThemeImg light={DOME.light} dark={DOME.dark} />
          </span>
        </li>
      )}
    </ul>
  );
}

/** "Show only" shortcuts, kept in step with the filter chips on the page. */
function FilterList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { streams, showOnly, showAll, go, view, setView } = useCalendarControls();
  const filtered = streams.size < STREAMS.length;
  return (
    <div className="navfilters">
      <div className="navfilters__head">
        <p className="sidenav__label">Show only</p>
        {filtered && (
          <button type="button" className="navfilters__all" onClick={showAll}>
            Show all
          </button>
        )}
      </div>
      <ul className="sidenav__list sidenav__list--filters">
        {STREAMS.map((s, i) => {
          const only = streams.size === 1 && streams.has(s.id);
          const hidden = !streams.has(s.id);
          return (
            <li key={s.id} style={{ '--i': CALENDAR_SECTIONS.length + i } as CSSProperties}>
              <button
                type="button"
                className="navfilter"
                data-stream={s.id}
                data-hidden={hidden || undefined}
                aria-pressed={only}
                aria-label={only ? `Showing only ${s.label}. Show everything again` : `Show only ${s.label}`}
                data-tip={collapsed ? (only ? `${s.label} only · tap to show all` : `Show only ${s.label}`) : undefined}
                onClick={() => {
                  showOnly(s.id);
                  // One kind of date can leave a single month looking empty, so show the whole year.
                  if (!only && view === 'month') setView('year');
                  go('calendar');
                  onNavigate?.();
                }}
              >
                <span className="navfilter__dot">
                  <StreamDot stream={s.id} size={12} />
                </span>
                <span className="navfilter__label">{s.label}</span>
                <span className="navfilter__count">{STREAM_COUNTS[s.id]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PageEntry({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { pathname } = useLocation();
  const active = item.matches ? item.matches(pathname) : pathname === item.to;
  return (
    <Link
      className={active ? 'navitem active' : 'navitem'}
      to={item.to ?? '/'}
      aria-current={active ? 'page' : undefined}
      data-tip={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
    >
      <span className="navitem__icon">
        <ThemeImg light={item.icon.light} dark={item.icon.dark} width={48} height={48} />
      </span>
      <span className="navitem__text">
        <span className="navitem__label">{item.label}</span>
        <span className="navitem__meta">{item.description}</span>
      </span>
      <span className="navitem__here" aria-hidden="true">
        <ThemeImg light={DOME.light} dark={DOME.dark} />
      </span>
    </Link>
  );
}

function TodayCard({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { go } = useCalendarControls();
  const today = localToday();
  const { y } = parts(today);
  const week = isoWeek(today).week;
  const t = trimester(today).n;
  const yearStart = dayOf(y, 1, 1);
  const yearDays = dayOf(y + 1, 1, 1) - yearStart;
  const progress = Math.round(((today - yearStart + 1) / yearDays) * 100);

  return (
    <Link
      to="/calendar"
      className="navtoday"
      aria-label={`Today is ${fmtMedium(today)}, week ${week}, trimester ${t}. Show today in the calendar.`}
      data-tip={collapsed ? `${fmtMedium(today)} · Week ${week}` : undefined}
      onClick={() => {
        go('today');
        onNavigate?.();
      }}
    >
      <span className="navtoday__full">
        <span className="navtoday__eyebrow">Today</span>
        <span className="navtoday__date">{fmtMedium(today)}</span>
        <span className="navtoday__meta">
          Week {week} · Trimester {t}
        </span>
        <span className="navtoday__progress">
          <span className="navtoday__bar" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </span>
          <span className="navtoday__caption">
            {progress}% of {y}
          </span>
        </span>
      </span>
      <span className="navtoday__mini" aria-hidden="true">
        <span className="navtoday__mini-label">Wk</span>
        <span className="navtoday__mini-week">{week}</span>
      </span>
    </Link>
  );
}
