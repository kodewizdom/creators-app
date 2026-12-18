import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from '@phosphor-icons/react';
import type { DayAvailability } from '../../context/AppContext';
import { areSlotsEqual, formatSlotsSummary } from './timeUtils';

interface CopyHoursPopoverProps {
  sourceDay: DayAvailability;
  allDays: DayAvailability[];
  openAbove?: boolean;
  onApply: (targetDays: string[]) => void;
  onClose: () => void;
}

const DAY_SHORT: Record<string, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
  Sunday: 'Sun',
};

function formatDayListSentence(days: DayAvailability[]): string {
  const names = days.map((d) => DAY_SHORT[d.day] ?? d.day);
  if (names.length === 0) return '';
  if (names.length === 1) {
    return `${names[0]} already has these hours — nothing to copy there.`;
  }
  const head = names.slice(0, -1).join(', ');
  const tail = names[names.length - 1];
  return `${head} and ${tail} already have these hours — nothing to copy there.`;
}

export function CopyHoursPopover({
  sourceDay,
  allDays,
  openAbove = false,
  onApply,
  onClose,
}: CopyHoursPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  const otherDays = useMemo(
    () => allDays.filter((d) => d.day !== sourceDay.day),
    [allDays, sourceDay.day],
  );

  const matchingDayNames = useMemo(() => {
    const matched = new Set<string>();
    for (const d of otherDays) {
      if (d.enabled && areSlotsEqual(d.slots, sourceDay.slots)) {
        matched.add(d.day);
      }
    }
    return matched;
  }, [otherDays, sourceDay.slots]);

  const [selectedTargets, setSelectedTargets] = useState<string[]>(() => {
    const unmatchedEnabled = otherDays
      .filter((d) => d.enabled && !matchingDayNames.has(d.day))
      .map((d) => d.day);
    if (unmatchedEnabled.length > 0) {
      return unmatchedEnabled;
    }
    const firstDisabled = otherDays.find((d) => !d.enabled);
    return firstDisabled ? [firstDisabled.day] : [];
  });

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const matchingDays = otherDays.filter((d) => matchingDayNames.has(d.day));
  const summaryText = formatSlotsSummary(sourceDay.slots);

  const toggleDay = (dayName: string) => {
    if (matchingDayNames.has(dayName)) return;
    setSelectedTargets((prev) =>
      prev.includes(dayName) ? prev.filter((item) => item !== dayName) : [...prev, dayName],
    );
  };

  const applyLabel =
    selectedTargets.length === 1
      ? `Copy to ${selectedTargets[0]}`
      : selectedTargets.length > 1
        ? `Copy to ${selectedTargets.length} days`
        : 'Copy hours';

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Copy ${sourceDay.day} hours`}
      className={`fixed top-1/2 left-1/2 z-40 flex max-h-[75vh] w-[min(280px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-2.5 overflow-y-auto rounded-[12px] border border-[#E6E3DE] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.16)] sm:absolute sm:right-0 sm:left-auto sm:translate-x-0 sm:translate-y-0 ${
        openAbove ? 'sm:top-auto sm:bottom-full sm:mb-1.5' : 'sm:top-full sm:mt-1.5'
      }`}
    >
      <div>
        <h3 className="font-geist text-[14px] leading-[1.3] font-semibold text-[#18171D]">
          Copy {sourceDay.day}&rsquo;s hours to
        </h3>
        <p className="mt-0.5 font-geist text-[12px] leading-[16px] text-[#5F5F69]">{summaryText}</p>
      </div>

      {/* Already matching note (C26b #1:4933) */}
      {matchingDays.length > 0 ? (
        <div className="rounded-[8px] bg-[#F3F2F0] px-2.5 py-2">
          <p className="font-geist text-[12px] leading-[16px] text-[#353241]">
            {formatDayListSentence(matchingDays)}
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-0.5">
        {otherDays.map((dayItem) => {
          const isAlreadySame = matchingDayNames.has(dayItem.day);
          const isChecked = isAlreadySame || selectedTargets.includes(dayItem.day);
          const willTurnOn = !isAlreadySame && !dayItem.enabled;

          return (
            <button
              key={dayItem.day}
              type="button"
              disabled={isAlreadySame}
              onClick={() => toggleDay(dayItem.day)}
              aria-pressed={isChecked}
              className={`flex w-full items-center gap-2.5 rounded-[6px] py-[4px] text-left transition-colors ${
                isAlreadySame ? 'cursor-default' : 'cursor-pointer hover:bg-[#FAFAF8]'
              }`}
            >
              <span
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                  isAlreadySame
                    ? 'border-[#D8D5CF] bg-[#F3F2F0] text-[#8E8D99]'
                    : isChecked
                      ? 'border-[#18171D] bg-[#18171D] text-white'
                      : 'border-[#D8D5CF] bg-white text-transparent'
                }`}
              >
                <Check size={11} weight="bold" aria-hidden="true" />
              </span>

              <span
                className={`flex-1 font-geist text-[13px] font-medium ${
                  isAlreadySame ? 'text-[#8E8D99]' : 'text-[#353241]'
                }`}
              >
                {dayItem.day}
              </span>

              {isAlreadySame ? (
                <span className="font-geist text-[11px] font-medium text-[#8E8D99]">
                  Same hours
                </span>
              ) : willTurnOn ? (
                <span className="font-geist text-[11px] font-medium text-[#8E8D99]">
                  Turns it on
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="font-geist text-[11.5px] leading-[15px] text-[#8E8D99]">
        Replaces the hours on the days you pick.
      </p>

      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-[10px] border border-[#E6E3DE] bg-white px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9]"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={selectedTargets.length === 0}
          onClick={() => onApply(selectedTargets)}
          className="cursor-pointer rounded-[10px] bg-[#18171D] px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {applyLabel}
        </button>
      </div>
    </div>
  );
}
