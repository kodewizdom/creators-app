import { useEffect, useRef } from 'react';
import { Check } from '@phosphor-icons/react';
import type { TimeSlot } from '../../context/AppContext';
import { formatTime12h, isTimeInsideExistingSlots, TIME_OPTIONS } from './timeUtils';

interface AddTimeSlotPopoverProps {
  dayName: string;
  existingSlots: TimeSlot[];
  openAbove?: boolean;
  onSelectStartTime: (startHhmm: string) => void;
  onClose: () => void;
}

const POPOVER_CANDIDATE_TIMES = TIME_OPTIONS.filter(
  (t) => t >= '08:00' && t <= '21:30',
);

export function AddTimeSlotPopover({
  dayName,
  existingSlots,
  openAbove = false,
  onSelectStartTime,
  onClose,
}: AddTimeSlotPopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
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

  const firstSuggestedTime =
    POPOVER_CANDIDATE_TIMES.find((t) => t >= '18:00' && !isTimeInsideExistingSlots(t, existingSlots)) ??
    POPOVER_CANDIDATE_TIMES.find((t) => !isTimeInsideExistingSlots(t, existingSlots)) ??
    null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label={`Add hours for ${dayName}`}
      className={`absolute left-0 z-30 flex w-[196px] flex-col gap-[2px] rounded-[10px] border border-[#E6E3DE] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.16)] ${
        openAbove ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
      }`}
    >
      <div className="no-scrollbar flex max-h-[210px] flex-col gap-[2px] overflow-y-auto">
        {POPOVER_CANDIDATE_TIMES.map((time) => {
          const inUse = isTimeInsideExistingSlots(time, existingSlots);
          const isSuggested = time === firstSuggestedTime;
          return (
            <button
              key={time}
              type="button"
              disabled={inUse}
              onClick={() => onSelectStartTime(time)}
              className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-[6px] text-left font-geist text-[13px] transition-colors ${
                inUse
                  ? 'cursor-not-allowed text-[#BEBDC4]'
                  : isSuggested
                    ? 'cursor-pointer bg-[#F3F2F0] font-semibold text-[#18171D]'
                    : 'cursor-pointer font-normal text-[#18171D] hover:bg-[#F5F6F9]'
              }`}
            >
              <span>{formatTime12h(time)}</span>
              {inUse ? (
                <span className="font-geist text-[10px] font-medium text-[#BEBDC4]">In use</span>
              ) : isSuggested ? (
                <Check size={13} weight="bold" className="text-[#18171D]" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-1 border-t border-[#E6E3DE] px-2 pt-1.5 pb-0.5">
        <p className="font-geist text-[11px] leading-[14px] text-[#8E8D99]">
          Times already in your hours are greyed out.
        </p>
      </div>
    </div>
  );
}
