import type { CallRequest } from '../context/AppContext';

export function sortUpcomingCalls(calls: CallRequest[]): CallRequest[] {
  return [...calls].sort((a, b) => {
    const aTodayPriority = a.isToday ? 0 : 1;
    const bTodayPriority = b.isToday ? 0 : 1;
    if (aTodayPriority !== bTodayPriority) {
      return aTodayPriority - bTodayPriority;
    }

    const aDay = Number.parseInt(a.dateNumLabel ?? '', 10);
    const bDay = Number.parseInt(b.dateNumLabel ?? '', 10);
    const aRank = Number.isNaN(aDay) ? Number.MAX_SAFE_INTEGER : aDay;
    const bRank = Number.isNaN(bDay) ? Number.MAX_SAFE_INTEGER : bDay;
    return aRank - bRank;
  });
}
