import { useEffect, useId, useMemo, useState } from 'react';
import { Calendar, CaretLeft, CaretRight, Warning, X } from '@phosphor-icons/react';
import type { UnavailableRange } from '../../context/AppContext';
import { formatIsoDate, formatRangeBadge, formatRangeSummary, getMonthTitle } from './timeUtils';

interface AddUnavailableDaysModalProps {
  existingRanges: UnavailableRange[];
  existingBlockedDates: string[];
  onAddRange: (range: Omit<UnavailableRange, 'id'>) => void;
  onClose: () => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const;

export function AddUnavailableDaysModal({
  existingRanges,
  existingBlockedDates,
  onAddRange,
  onClose,
}: AddUnavailableDaysModalProps) {
  const headingId = useId();
  const noteId = useId();

  // Default to October 2026 matching Figma #1:5949 calendar view, navigable across any month
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(9); // 0-indexed -> 9 = October
  const [rangeStart, setRangeStart] = useState<string>('2026-10-20');
  const [rangeEnd, setRangeEnd] = useState<string>('2026-10-22');
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const blockedSet = useMemo(() => new Set(existingBlockedDates), [existingBlockedDates]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday-first offset 0..6
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < leadingBlanks; i += 1) {
      cells.push({ day: null, iso: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ day, iso: formatIsoDate(viewYear, viewMonth, day) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, iso: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthExistingNotices = useMemo(() => {
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return existingRanges
      .filter((r) => r.startDate.startsWith(monthPrefix) || r.endDate.startsWith(monthPrefix))
      .map((r) => {
        const badge = formatRangeBadge(r.startDate, r.endDate);
        const titleMonth = badge.monthLabel.charAt(0) + badge.monthLabel.slice(1).toLowerCase();
        const reason = r.note.trim() ? ` (${r.note.trim()})` : '';
        return `${titleMonth} ${badge.dayLabel} is already unavailable${reason}`;
      });
  }, [existingRanges, viewYear, viewMonth]);

  const orderedStart = rangeStart && rangeEnd ? (rangeStart <= rangeEnd ? rangeStart : rangeEnd) : rangeStart;
  const orderedEnd = rangeStart && rangeEnd ? (rangeStart <= rangeEnd ? rangeEnd : rangeStart) : rangeStart;

  const handleDayClick = (iso: string) => {
    if (!selectingEnd) {
      setRangeStart(iso);
      setRangeEnd(iso);
      setSelectingEnd(true);
    } else {
      if (iso < rangeStart) {
        setRangeEnd(rangeStart);
        setRangeStart(iso);
      } else {
        setRangeEnd(iso);
      }
      setSelectingEnd(false);
    }
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleConfirm = () => {
    if (!orderedStart || !orderedEnd) return;
    onAddRange({
      startDate: orderedStart,
      endDate: orderedEnd,
      note: note.trim() || 'Unavailable',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171D]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="flex max-h-[90vh] w-full max-w-[540px] flex-col gap-4 overflow-y-auto rounded-[18px] bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.2)] sm:p-6"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id={headingId}
              className="font-geist text-[18px] leading-[1.3] font-semibold text-[#18171D]"
            >
              Add unavailable days
            </h2>
            <p className="mt-0.5 font-geist text-[13px] leading-[18px] text-[#5F5F69]">
              Pick the days you&rsquo;re not available. No one can book you on these days.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="-m-1 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#5F5F69] transition-colors hover:bg-[#F5F6F9] hover:text-[#18171D]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Month Calendar */}
        <div className="flex flex-col gap-1.5 rounded-[12px] border border-[#E6E3DE] p-3.5 sm:p-4">
          <div className="flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#353241] transition-colors hover:bg-[#F5F6F9]"
            >
              <CaretLeft size={14} weight="bold" aria-hidden="true" />
            </button>
            <span className="font-geist text-[14px] font-semibold text-[#18171D]">
              {getMonthTitle(viewYear, viewMonth)}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#353241] transition-colors hover:bg-[#F5F6F9]"
            >
              <CaretRight size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 font-geist text-[11px] font-medium text-[#8E8D99]"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <span key={`empty-${idx}`} className="h-[34px]" />;
              }

              const iso = cell.iso;
              const isStart = orderedStart === iso;
              const isEnd = orderedEnd === iso;
              const isMiddle = Boolean(orderedStart && orderedEnd && iso > orderedStart && iso < orderedEnd);
              const isAlreadyBlocked = blockedSet.has(iso);

              let cellClasses =
                'text-[#18171D] hover:bg-[#F5F6F9] rounded-[8px] font-normal';
              if (isStart && isEnd) {
                cellClasses = 'bg-[#18171D] text-white font-semibold rounded-[8px]';
              } else if (isStart) {
                cellClasses = 'bg-[#18171D] text-white font-semibold rounded-l-[8px]';
              } else if (isEnd) {
                cellClasses = 'bg-[#18171D] text-white font-semibold rounded-r-[8px]';
              } else if (isMiddle) {
                cellClasses = 'bg-[#E2E0E6] text-[#18171D] font-semibold rounded-none';
              } else if (isAlreadyBlocked) {
                cellClasses =
                  'bg-[#F5F6F9] text-[#8E8D99] line-through rounded-[8px] hover:bg-[#E2E0E6]';
              }

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => handleDayClick(iso)}
                  aria-label={`Select ${iso}`}
                  aria-pressed={isStart || isEnd || isMiddle}
                  className={`flex h-[34px] w-full cursor-pointer items-center justify-center font-geist text-[13px] transition-colors ${cellClasses}`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {monthExistingNotices.length > 0 ? (
            <p className="pt-1 font-geist text-[11px] leading-[15px] text-[#8E8D99]">
              {monthExistingNotices.join(' · ')}
            </p>
          ) : null}
        </div>

        {/* Selected Dates Summary Pill */}
        <div className="flex items-center gap-2 rounded-[10px] bg-[#F3F2F0] px-3 py-2.5">
          <Calendar size={15} className="shrink-0 text-[#18171D]" aria-hidden="true" />
          <span className="font-geist text-[13px] font-semibold text-[#18171D]">
            {orderedStart && orderedEnd
              ? formatRangeSummary(orderedStart, orderedEnd)
              : 'Pick one or more dates above'}
          </span>
        </div>

        {/* Optional Note Input */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={noteId}
            className="font-geist text-[12.5px] font-medium text-[#353241]"
          >
            Note for yourself (optional)
          </label>
          <input
            id={noteId}
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Goa shoot"
            className="w-full rounded-[10px] border border-[#E6E3DE] bg-white px-3 py-2 font-geist text-[13.5px] text-[#18171D] placeholder:text-[#8E8D99] focus:border-[#18171D] focus:outline-none"
          />
        </div>

        {/* Affected Calls Info Banner (#1:6283) */}
        {orderedStart && orderedEnd && existingRanges.length > 0 ? (
          <div className="flex items-start gap-2 rounded-[12px] bg-[#FFF4E5] px-3.5 py-2.5 text-[#B06810]">
            <Warning size={15} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="font-geist text-[12px] leading-[17px]">
              Already-confirmed calls stay booked. Any new fan or brand requests won&rsquo;t be
              allowed on blocked dates.
            </p>
          </div>
        ) : null}

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[10px] border border-[#E6E3DE] bg-white px-4 py-2 font-geist text-[13px] font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!orderedStart || !orderedEnd}
            onClick={handleConfirm}
            className="cursor-pointer rounded-[10px] bg-[#18171D] px-4 py-2 font-geist text-[13px] font-semibold text-white transition-colors hover:bg-[#2a2832] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Add unavailable days
          </button>
        </div>
      </div>
    </div>
  );
}
