import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { StreamId } from '../content/agencyCalendar';
import { usePersistentState } from '../shell/usePersistentState';
import { STREAM_ORDER } from './model';
import type { View } from './types';

/** Places in the calendar page the side nav can send people to. */
export type CalendarTarget = 'today' | 'overview' | 'upcoming' | 'glance' | 'calendar' | 'guide';

interface CalendarControls {
  streams: Set<StreamId>;
  setStreamList: (next: StreamId[] | ((list: StreamId[]) => StreamId[])) => void;
  /** Show only one kind of date, or everything again when it is already the only one. */
  showOnly: (stream: StreamId) => void;
  showAll: () => void;
  view: View;
  setView: (view: View) => void;
  /** The latest request from outside the page (the side nav), handled once by the page. */
  request: { seq: number; target: CalendarTarget } | null;
  go: (target: CalendarTarget) => void;
  clearRequest: () => void;
}

const Ctx = createContext<CalendarControls | null>(null);

/**
 * Filters, view and "take me to" requests live here rather than in the page,
 * so the side nav and the calendar stay in step.
 */
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [streamList, setStreamList] = usePersistentState<StreamId[]>('hd-calendar.streams', STREAM_ORDER);
  const [view, setView] = usePersistentState<View>('hd-calendar.view', 'month');
  const [request, setRequest] = useState<CalendarControls['request']>(null);

  const streams = useMemo(() => new Set(streamList.filter((s) => STREAM_ORDER.includes(s))), [streamList]);

  const showOnly = useCallback(
    (stream: StreamId) =>
      setStreamList((list) => (list.length === 1 && list[0] === stream ? STREAM_ORDER : [stream])),
    [setStreamList],
  );
  const showAll = useCallback(() => setStreamList(STREAM_ORDER), [setStreamList]);
  const go = useCallback((target: CalendarTarget) => setRequest((r) => ({ seq: (r?.seq ?? 0) + 1, target })), []);
  const clearRequest = useCallback(() => setRequest(null), []);

  const value = useMemo(
    () => ({ streams, setStreamList, showOnly, showAll, view, setView, request, go, clearRequest }),
    [streams, setStreamList, showOnly, showAll, view, setView, request, go, clearRequest],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCalendarControls(): CalendarControls {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCalendarControls needs a CalendarProvider');
  return ctx;
}
