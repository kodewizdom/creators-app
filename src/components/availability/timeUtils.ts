import type { TimeSlot } from '../../context/AppContext';

export const TIME_OPTIONS: string[] = Array.from({ length: 35 }, (_, idx) => {
  const totalMinutes = 6 * 60 + idx * 30; // 06:00 to 23:00
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
});

export function timeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 30, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h24) || Number.isNaN(m)) return hhmm;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTimeRange(start: string, end: string): string {
  const sPeriod = Number(start.split(':')[0]) >= 12 ? 'PM' : 'AM';
  const ePeriod = Number(end.split(':')[0]) >= 12 ? 'PM' : 'AM';
  const formattedEnd = formatTime12h(end);
  if (sPeriod === ePeriod) {
    const startNoPeriod = formatTime12h(start).replace(/ (AM|PM)$/, '');
    return `${startNoPeriod} – ${formattedEnd}`;
  }
  return `${formatTime12h(start)} – ${formattedEnd}`;
}

export function formatSlotsSummary(slots: TimeSlot[]): string {
  if (slots.length === 0) return 'Unavailable';
  return slots.map((slot) => formatTimeRange(slot.start, slot.end)).join(', ');
}

export function isTimeInsideExistingSlots(hhmm: string, slots: TimeSlot[]): boolean {
  const mins = timeToMinutes(hhmm);
  return slots.some((slot) => {
    const start = timeToMinutes(slot.start);
    const end = timeToMinutes(slot.end);
    return mins >= start && mins < end;
  });
}

export function findDefaultEndForStart(startHhmm: string, slots: TimeSlot[]): string {
  const startMins = timeToMinutes(startHhmm);
  const blockingStarts = slots
    .map((s) => timeToMinutes(s.start))
    .filter((s) => s > startMins)
    .sort((a, b) => a - b);
  const nextBoundary = blockingStarts[0] ?? 23 * 60;
  const candidate = Math.min(startMins + 120, nextBoundary, 23 * 60);
  if (candidate <= startMins) {
    return minutesToTime(Math.min(startMins + 60, 23 * 60));
  }
  return minutesToTime(candidate);
}

export function areSlotsEqual(a: TimeSlot[], b: TimeSlot[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort((x, y) => timeToMinutes(x.start) - timeToMinutes(y.start));
  const sortedB = [...b].sort((x, y) => timeToMinutes(x.start) - timeToMinutes(y.start));
  return sortedA.every(
    (slot, idx) => slot.start === sortedB[idx].start && slot.end === sortedB[idx].end,
  );
}

const MONTH_ABBR = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getMonthTitle(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function formatIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatRangeBadge(startIso: string, endIso: string): {
  monthLabel: string;
  dayLabel: string;
} {
  const s = new Date(`${startIso}T00:00:00`);
  const e = new Date(`${endIso}T00:00:00`);
  const startMonth = MONTH_ABBR[s.getMonth()];
  const endMonth = MONTH_ABBR[e.getMonth()];
  const sDay = s.getDate();
  const eDay = e.getDate();

  if (startIso === endIso) {
    return { monthLabel: startMonth, dayLabel: String(sDay) };
  }
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return { monthLabel: startMonth, dayLabel: `${sDay}–${eDay}` };
  }
  return { monthLabel: `${startMonth}–${endMonth}`, dayLabel: `${sDay}–${eDay}` };
}

export function formatRangeSummary(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T00:00:00`);
  const e = new Date(`${endIso}T00:00:00`);
  const sText = `${WEEKDAY_SHORT[s.getDay()]}, ${MONTH_SHORT[s.getMonth()]} ${s.getDate()}`;
  const days = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  if (startIso === endIso) {
    return `${sText} · 1 day unavailable`;
  }
  const eText = `${WEEKDAY_SHORT[e.getDay()]}, ${MONTH_SHORT[e.getMonth()]} ${e.getDate()}`;
  return `${sText} – ${eText} · ${days} days unavailable`;
}

export interface AddSlotPopoverPosition {
  left: number;
  top?: number;
  bottom?: number;
  maxListHeight: number;
}

const ADD_POPOVER_WIDTH = 196;
const ADD_POPOVER_EST_HEIGHT = 272;
const VIEWPORT_MARGIN = 12;

export function computeAddSlotPopoverPosition(rect: DOMRect): AddSlotPopoverPosition {
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;

  const left = Math.min(
    viewportWidth - ADD_POPOVER_WIDTH - VIEWPORT_MARGIN,
    Math.max(VIEWPORT_MARGIN, rect.left),
  );

  const spaceBelow = viewportHeight - rect.bottom - VIEWPORT_MARGIN;
  const spaceAbove = rect.top - VIEWPORT_MARGIN;
  const openAbove = spaceBelow < ADD_POPOVER_EST_HEIGHT && spaceAbove > spaceBelow;

  if (openAbove) {
    const bottom = Math.max(VIEWPORT_MARGIN, viewportHeight - rect.top + 6);
    const maxListHeight = Math.max(120, Math.min(210, spaceAbove - 62));
    return { left, bottom, maxListHeight };
  }

  const top = Math.max(VIEWPORT_MARGIN, rect.bottom + 6);
  const maxListHeight = Math.max(120, Math.min(210, spaceBelow - 62));
  return { left, top, maxListHeight };
}
