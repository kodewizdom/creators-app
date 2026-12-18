import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CaretDown,
  Check,
  CurrencyCircleDollar,
  Globe,
  Plus,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { AddTimeSlotPopover } from '../components/availability/AddTimeSlotPopover';
import { AddUnavailableDaysModal } from '../components/availability/AddUnavailableDaysModal';
import { CopyHoursPopover } from '../components/availability/CopyHoursPopover';
import {
  computeAddSlotPopoverPosition,
  findDefaultEndForStart,
  formatRangeBadge,
  formatTime12h,
  TIME_OPTIONS,
  timeToMinutes,
  type AddSlotPopoverPosition,
} from '../components/availability/timeUtils';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { RECOMMENDED_BOOKING_RULES, ROUTES, useApp, type TimeSlot } from '../context/AppContext';

type InnerTab = 'availability' | 'pricing';

const TIMEZONE_OPTIONS = [
  'Asia/Kolkata (IST)',
  'America/New_York (EST)',
  'America/Los_Angeles (PST)',
  'Europe/London (GMT)',
  'Asia/Singapore (SGT)',
] as const;

const BREAK_OPTIONS = [0, 10, 15, 30] as const;
const NOTICE_OPTIONS = [2, 12, 24, 48] as const;
const WINDOW_OPTIONS = [14, 30, 60, 90] as const;
const DURATION_OPTIONS = [15, 30, 45, 60] as const;

const SAVE_DELAY_MS = 800;
const TOAST_AUTO_DISMISS_MS = 4500;

export function AvailabilityPage() {
  const navigate = useNavigate();
  const {
    bookingsState,
    setAvailability,
    addUnavailableRange,
    removeUnavailableRange,
    replaceUnavailableRanges,
    setTimezone,
    setBookingRules,
    setPricePerSession,
    setSessionDurationMinutes,
    setHasUnsavedChanges,
    saveAvailabilitySettings,
  } = useApp();

  const [baselineSnapshot, setBaselineSnapshot] = useState(() => ({
    availability: bookingsState.availability,
    unavailableRanges: bookingsState.unavailableRanges,
    timezone: bookingsState.timezone,
    bookingRules: bookingsState.bookingRules,
    pricePerSession: bookingsState.pricePerSession,
    sessionDurationMinutes: bookingsState.sessionDurationMinutes,
  }));

  const [innerTab, setInnerTab] = useState<InnerTab>('availability');
  const [addMenuAnchor, setAddMenuAnchor] = useState<{
    day: string;
    position: AddSlotPopoverPosition;
  } | null>(null);
  const [copyMenuDay, setCopyMenuDay] = useState<string | null>(null);
  const [unavailableModalOpen, setUnavailableModalOpen] = useState(false);

  const [pendingLeaveAction, setPendingLeaveAction] = useState<(() => void) | null>(null);
  const [pendingTab, setPendingTab] = useState<InnerTab | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isDirty = bookingsState.isDirty;

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isSaving) return;
      if (pendingLeaveAction) {
        setPendingLeaveAction(null);
      } else if (pendingTab) {
        setPendingTab(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, pendingLeaveAction, pendingTab]);

  const dismissSavedToast = () => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setSavedToast(false);
  };

  const restoreBaseline = () => {
    setAvailability(baselineSnapshot.availability);
    replaceUnavailableRanges(baselineSnapshot.unavailableRanges);
    setTimezone(baselineSnapshot.timezone);
    setBookingRules(baselineSnapshot.bookingRules);
    setPricePerSession(baselineSnapshot.pricePerSession);
    setSessionDurationMinutes(baselineSnapshot.sessionDurationMinutes);
    setHasUnsavedChanges(false);
  };

  const executeSave = (options?: { onSaved?: () => void; showToast?: boolean }) => {
    if (isSaving) return;
    const showToast = options?.showToast ?? true;

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }

    setSavedToast(false);
    setIsSaving(true);

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      saveAvailabilitySettings();
      setBaselineSnapshot({
        availability: bookingsState.availability,
        unavailableRanges: bookingsState.unavailableRanges,
        timezone: bookingsState.timezone,
        bookingRules: bookingsState.bookingRules,
        pricePerSession: bookingsState.pricePerSession,
        sessionDurationMinutes: bookingsState.sessionDurationMinutes,
      });
      setIsSaving(false);
      options?.onSaved?.();

      if (showToast) {
        setSavedToast(true);
        toastTimerRef.current = window.setTimeout(() => {
          toastTimerRef.current = null;
          setSavedToast(false);
        }, TOAST_AUTO_DISMISS_MS);
      }
    }, SAVE_DELAY_MS);
  };

  const toggleDay = (dayName: string) => {
    const next = bookingsState.availability.map((item) => {
      if (item.day !== dayName) return item;
      const enabled = !item.enabled;
      return {
        ...item,
        enabled,
        slots:
          enabled && item.slots.length === 0
            ? [{ id: `${dayName.toLowerCase()}-${Date.now()}`, start: '10:00', end: '14:00' }]
            : item.slots,
      };
    });
    setAvailability(next);
  };

  const handleUpdateSlot = (
    dayName: string,
    slotId: string,
    field: 'start' | 'end',
    value: string,
  ) => {
    const next = bookingsState.availability.map((item) => {
      if (item.day !== dayName) return item;
      const nextSlots = item.slots.map((slot) => {
        if (slot.id !== slotId) return slot;
        if (field === 'start') {
          const nextEnd =
            timeToMinutes(value) >= timeToMinutes(slot.end)
              ? TIME_OPTIONS.find((t) => timeToMinutes(t) > timeToMinutes(value)) ?? '23:00'
              : slot.end;
          return { ...slot, start: value, end: nextEnd };
        }
        return { ...slot, end: value };
      });
      return { ...item, slots: nextSlots };
    });
    setAvailability(next);
  };

  const handleAddSlotFromPopover = (dayName: string, startHhmm: string) => {
    const targetDay = bookingsState.availability.find((d) => d.day === dayName);
    if (!targetDay) return;
    const endHhmm = findDefaultEndForStart(startHhmm, targetDay.slots);
    const newSlot: TimeSlot = {
      id: `${dayName.toLowerCase()}-${Date.now()}`,
      start: startHhmm,
      end: endHhmm,
    };

    const next = bookingsState.availability.map((item) => {
      if (item.day !== dayName) return item;
      const sorted = [...item.slots, newSlot].sort(
        (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start),
      );
      return { ...item, enabled: true, slots: sorted };
    });
    setAvailability(next);
    setAddMenuAnchor(null);
  };

  const handleRemoveSlot = (dayName: string, slotId: string) => {
    const next = bookingsState.availability.map((item) => {
      if (item.day !== dayName) return item;
      const remaining = item.slots.filter((s) => s.id !== slotId);
      return {
        ...item,
        enabled: remaining.length > 0,
        slots: remaining,
      };
    });
    setAvailability(next);
  };

  const handleCopyHoursApply = (sourceDayName: string, targetDays: string[]) => {
    const source = bookingsState.availability.find((d) => d.day === sourceDayName);
    if (!source) return;

    const next = bookingsState.availability.map((item) => {
      if (!targetDays.includes(item.day)) return item;
      const clonedSlots: TimeSlot[] = source.slots.map((s, idx) => ({
        id: `${item.day.toLowerCase()}-copy-${Date.now()}-${idx}`,
        start: s.start,
        end: s.end,
      }));
      return {
        ...item,
        enabled: true,
        slots: clonedSlots,
      };
    });
    setAvailability(next);
    setCopyMenuDay(null);
  };

  const handleBeforeLeave = (proceed: () => void): boolean => {
    if (isSaving) return false;
    if (isDirty) {
      setPendingLeaveAction(() => proceed);
      return false;
    }
    return true;
  };

  const handleBackClick = () => {
    if (!handleBeforeLeave(() => navigate(ROUTES.bookings))) return;
    navigate(ROUTES.bookings);
  };

  const handleSelectInnerTab = (nextTab: InnerTab) => {
    if (nextTab === innerTab || isSaving) return;
    if (isDirty) {
      setPendingTab(nextTab);
      return;
    }
    setInnerTab(nextTab);
  };

  const handleLeaveDiscard = () => {
    const proceed = pendingLeaveAction;
    restoreBaseline();
    setPendingLeaveAction(null);
    proceed?.();
  };

  const handleLeaveSave = () => {
    const proceed = pendingLeaveAction;
    executeSave({
      showToast: false,
      onSaved: () => {
        setPendingLeaveAction(null);
        proceed?.();
      },
    });
  };

  const handleTabDiscard = () => {
    const nextTab = pendingTab;
    restoreBaseline();
    setPendingTab(null);
    if (nextTab) setInnerTab(nextTab);
  };

  const handleTabSave = () => {
    const nextTab = pendingTab;
    executeSave({
      showToast: true,
      onSaved: () => {
        setPendingTab(null);
        if (nextTab) setInnerTab(nextTab);
      },
    });
  };

  const saveDisabled = !isSaving && !isDirty && bookingsState.bookingsSetupComplete;

  return (
    <DashboardLayout
      title="Availability & pricing"
      subtitle="Set when people can book you, and what your calls cost."
      activeNav="bookings"
      onBeforeLeave={handleBeforeLeave}
      headerRight={
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timezone Pill Select (#1:4569) */}
          <div className="relative inline-flex items-center rounded-[10px] border border-[#E6E3DE] bg-white px-3 py-2 text-[#353241]">
            <Globe size={14} className="mr-1.5 shrink-0 text-[#5F5F69]" aria-hidden="true" />
            <select
              aria-label="Timezone"
              disabled={isSaving}
              value={bookingsState.timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-5 font-geist text-[13px] font-medium text-[#353241] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <CaretDown
              size={12}
              className="pointer-events-none absolute right-2.5 text-[#5F5F69]"
              aria-hidden="true"
            />
          </div>

          {/* Primary Save CTA (C5 #1:4573 & C40 #1:5053 Saving…) */}
          <button
            type="button"
            disabled={saveDisabled || isSaving}
            onClick={() => executeSave({ showToast: true })}
            className={`inline-flex min-w-[138px] items-center justify-center gap-1.5 rounded-[10px] px-4 py-2.5 font-geist text-[13px] leading-none font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] ${
              isSaving
                ? 'cursor-wait bg-[#353241] text-white'
                : saveDisabled
                  ? 'cursor-not-allowed bg-[#F3F2F0] text-[#A09FA8]'
                  : 'cursor-pointer bg-[#18171D] text-white hover:bg-[#2a2832]'
            }`}
          >
            <span>{isSaving ? 'Saving…' : 'Save availability'}</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top Row: Back Link + Inner Tabs + Dirty Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleBackClick}
              className="inline-flex cursor-pointer items-center gap-1.5 font-geist text-[13px] font-medium text-[#5F5F69] transition-colors hover:text-[#18171D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Bookings</span>
            </button>

            {/* Inner Tabs (#1:6031) */}
            <div
              role="tablist"
              aria-label="Availability and pricing sections"
              className="inline-flex items-center gap-1 rounded-[12px] border border-[#E6E3DE] bg-white p-1"
            >
              <button
                type="button"
                role="tab"
                disabled={isSaving}
                aria-selected={innerTab === 'availability'}
                onClick={() => handleSelectInnerTab('availability')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[9px] px-[16px] py-[8px] font-geist text-[13px] leading-none transition-colors disabled:cursor-not-allowed ${
                  innerTab === 'availability'
                    ? 'bg-[#18171D] font-semibold text-white'
                    : 'font-medium text-[#5F5F69] hover:text-[#18171D]'
                }`}
              >
                <Calendar size={15} aria-hidden="true" />
                <span>Availability</span>
              </button>
              <button
                type="button"
                role="tab"
                disabled={isSaving}
                aria-selected={innerTab === 'pricing'}
                onClick={() => handleSelectInnerTab('pricing')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[9px] px-[16px] py-[8px] font-geist text-[13px] leading-none transition-colors disabled:cursor-not-allowed ${
                  innerTab === 'pricing'
                    ? 'bg-[#18171D] font-semibold text-white'
                    : 'font-medium text-[#5F5F69] hover:text-[#18171D]'
                }`}
              >
                <CurrencyCircleDollar size={15} aria-hidden="true" />
                <span>Pricing</span>
              </button>
            </div>
          </div>

          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E5] px-2.5 py-1 font-geist text-[11.5px] font-medium text-[#B06810]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B06810]" aria-hidden="true" />
              Unsaved changes
            </span>
          ) : null}
        </div>

        {innerTab === 'availability' ? (
          /* Two-Column Body (#1:4575) */
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
            {/* Left Column: Weekly Hours Card (#1:4577) + Approval Note (#1:4668) */}
            <div className="flex min-w-0 flex-col gap-4">
              <section className="rounded-[14px] border border-[#E2E0E6] bg-white p-5 lg:p-6">
                <h2 className="font-geist text-[16px] leading-[1.3] font-semibold text-[#18171D]">
                  Weekly hours
                </h2>
                <p className="mt-1 font-geist text-[13px] leading-[18px] text-[#5F5F69]">
                  Set when you&rsquo;re free. Fans and brands book from these hours — you approve
                  every request. Brand calls follow your AI agent&rsquo;s hours while it&rsquo;s
                  on.
                </p>

                <div className="mt-4 divide-y divide-[#E2E0E6]">
                  {bookingsState.availability.map((dayItem, dayIndex) => {
                    const isCopyOpen = copyMenuDay === dayItem.day;
                    const isAddOpen = addMenuAnchor?.day === dayItem.day;
                    const openPopoverAbove = dayIndex >= 4;

                    return (
                      <div
                        key={dayItem.day}
                        className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap lg:gap-x-4"
                      >
                        {/* Day Checkbox + Name */}
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => toggleDay(dayItem.day)}
                          aria-pressed={dayItem.enabled}
                          className="flex shrink-0 cursor-pointer items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span
                            className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                              dayItem.enabled
                                ? 'border-[#18171D] bg-[#18171D] text-white'
                                : 'border-[1.5px] border-[#D8D5CF] bg-white text-transparent'
                            }`}
                          >
                            <Check size={12} weight="bold" aria-hidden="true" />
                          </span>
                          <span
                            className={`w-[84px] font-geist text-[13.5px] leading-none font-semibold ${
                              dayItem.enabled ? 'text-[#18171D]' : 'font-normal text-[#8E8D99]'
                            }`}
                          >
                            {dayItem.day}
                          </span>
                        </button>

                        {/* Slots List + Inline Add (+) */}
                        <div className="relative flex min-w-0 flex-1 flex-wrap items-center gap-2">
                          {dayItem.enabled ? (
                            <>
                              {dayItem.slots.map((slot) => (
                                <div
                                  key={slot.id}
                                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#D8D5CF] bg-white px-2.5 py-[5px] font-geist text-[13px] font-medium text-[#18171D]"
                                >
                                  <select
                                    aria-label={`${dayItem.day} start time`}
                                    disabled={isSaving}
                                    value={slot.start}
                                    onChange={(e) =>
                                      handleUpdateSlot(
                                        dayItem.day,
                                        slot.id,
                                        'start',
                                        e.target.value,
                                      )
                                    }
                                    className="cursor-pointer appearance-none bg-transparent pr-0.5 text-[12.5px] font-medium text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    {TIME_OPTIONS.slice(0, -1).map((t) => (
                                      <option key={t} value={t}>
                                        {formatTime12h(t)}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="text-[#8E8D99]" aria-hidden="true">
                                    –
                                  </span>
                                  <select
                                    aria-label={`${dayItem.day} end time`}
                                    disabled={isSaving}
                                    value={slot.end}
                                    onChange={(e) =>
                                      handleUpdateSlot(
                                        dayItem.day,
                                        slot.id,
                                        'end',
                                        e.target.value,
                                      )
                                    }
                                    className="cursor-pointer appearance-none bg-transparent pl-0.5 text-[12.5px] font-medium text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    {TIME_OPTIONS.filter(
                                      (t) => timeToMinutes(t) > timeToMinutes(slot.start),
                                    ).map((t) => (
                                      <option key={t} value={t}>
                                        {formatTime12h(t)}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleRemoveSlot(dayItem.day, slot.id)}
                                    aria-label={`Remove ${dayItem.day} slot`}
                                    className="ml-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded text-[#8E8D99] transition-colors hover:bg-[#F5F6F9] hover:text-[#18171D] disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <X size={11} weight="bold" aria-hidden="true" />
                                  </button>
                                </div>
                              ))}

                              {/* + Add Hours Button (C25 #1:4119) */}
                              <div className="relative">
                                <button
                                  type="button"
                                  disabled={isSaving}
                                  data-add-hours-trigger="true"
                                  aria-label={`Add hours for ${dayItem.day}`}
                                  aria-expanded={isAddOpen}
                                  onClick={(event) => {
                                    setCopyMenuDay(null);
                                    if (isAddOpen) {
                                      setAddMenuAnchor(null);
                                      return;
                                    }
                                    const rect = event.currentTarget.getBoundingClientRect();
                                    setAddMenuAnchor({
                                      day: dayItem.day,
                                      position: computeAddSlotPopoverPosition(rect),
                                    });
                                  }}
                                  className={`flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[8px] border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isAddOpen
                                      ? 'border-[#18171D] bg-[#F5F6F9] text-[#18171D]'
                                      : 'border-[#E2E0E6] bg-white text-[#353241] hover:border-[#C9C6D0]'
                                  }`}
                                >
                                  <Plus size={14} weight="bold" aria-hidden="true" />
                                </button>

                                {isAddOpen && addMenuAnchor ? (
                                  <AddTimeSlotPopover
                                    dayName={dayItem.day}
                                    existingSlots={dayItem.slots}
                                    position={addMenuAnchor.position}
                                    onSelectStartTime={(time) =>
                                      handleAddSlotFromPopover(dayItem.day, time)
                                    }
                                    onClose={() => setAddMenuAnchor(null)}
                                  />
                                ) : null}
                              </div>
                            </>
                          ) : (
                            <span className="font-geist text-[13px] font-normal text-[#8E8D99]">
                              Unavailable
                            </span>
                          )}
                        </div>

                        {/* Copy Hours Action (C26 #1:3872 / C26b #1:4723) */}
                        <div className="relative ml-auto shrink-0">
                          {dayItem.enabled ? (
                            <>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => {
                                  setAddMenuAnchor(null);
                                  setCopyMenuDay((prev) =>
                                    prev === dayItem.day ? null : dayItem.day,
                                  );
                                }}
                                aria-expanded={isCopyOpen}
                                className={`cursor-pointer rounded px-1.5 py-1 font-geist text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                  isCopyOpen
                                    ? 'bg-[#F5F6F9] text-[#18171D]'
                                    : 'text-[#8E8D99] hover:text-[#18171D]'
                                }`}
                              >
                                Copy
                              </button>

                              {isCopyOpen ? (
                                <CopyHoursPopover
                                  sourceDay={dayItem}
                                  allDays={bookingsState.availability}
                                  openAbove={openPopoverAbove}
                                  onApply={(targets) => handleCopyHoursApply(dayItem.day, targets)}
                                  onClose={() => setCopyMenuDay(null)}
                                />
                              ) : null}
                            </>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Approval Note Banner (#1:4668) */}
                <div className="mt-4 flex items-start gap-2.5 rounded-[10px] bg-[#F5F6F9] px-3.5 py-3">
                  <ShieldCheck
                    size={16}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-[#353241]"
                    aria-hidden="true"
                  />
                  <p className="font-geist text-[12px] leading-[18px] text-[#353241]">
                    Changes to your hours only apply to new bookings — calls already booked
                    won&rsquo;t change. Every request needs your approval, and unanswered requests
                    expire after 48h or 2h before the call.
                  </p>
                </div>
              </section>
            </div>

            {/* Right Column (#1:4671) */}
            <div className="flex min-w-0 flex-col gap-4">
              {/* Card: Unavailable days (#1:4672) */}
              <section className="flex flex-col gap-3 rounded-[14px] border border-[#E2E0E6] bg-white p-5">
                <div>
                  <h2 className="font-geist text-[15px] leading-[1.3] font-semibold text-[#18171D]">
                    Unavailable days
                  </h2>
                  <p className="mt-1 font-geist text-[12.5px] leading-[18px] text-[#5F5F69]">
                    No one can book you on these days. If your AI agent is on, it still takes brand
                    calls.
                  </p>
                </div>

                {bookingsState.unavailableRanges.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {bookingsState.unavailableRanges.map((range) => {
                      const badge = formatRangeBadge(range.startDate, range.endDate);
                      return (
                        <div
                          key={range.id}
                          className="flex items-center gap-3 rounded-[10px] bg-[#F5F6F9] px-3 py-2.5"
                        >
                          <div className="flex w-[44px] shrink-0 flex-col items-center">
                            <span className="font-geist text-[10px] leading-[1.1] font-semibold text-[#8E8D99]">
                              {badge.monthLabel}
                            </span>
                            <span className="font-geist text-[15px] leading-[1.2] font-semibold text-[#18171D]">
                              {badge.dayLabel}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-geist text-[13px] leading-[1.3] font-semibold text-[#18171D]">
                              {range.note || 'Unavailable'}
                            </p>
                            <p className="font-geist text-[11.5px] leading-[1.3] text-[#5F5F69]">
                              Unavailable all day
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => removeUnavailableRange(range.id)}
                            aria-label={`Remove ${range.note || 'blocked'} dates`}
                            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#8E8D99] transition-colors hover:bg-white hover:text-[#18171D] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <X size={13} weight="bold" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-[10px] bg-[#FAFAF8] px-3 py-2.5 font-geist text-[12px] text-[#6C6C77]">
                    No blocked dates added yet.
                  </p>
                )}

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setUnavailableModalOpen(true)}
                  className="w-full cursor-pointer rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 py-2.5 font-geist text-[13px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Add unavailable days
                </button>
              </section>

              {/* Card: Booking rules (#1:4685) */}
              <section className="flex flex-col gap-3 rounded-[14px] border border-[#E2E0E6] bg-white p-5">
                <div>
                  <h2 className="font-geist text-[15px] leading-[1.3] font-semibold text-[#18171D]">
                    Booking rules
                  </h2>
                  <p className="mt-1 font-geist text-[12.5px] leading-[18px] text-[#5F5F69]">
                    Recommended settings — most creators keep these.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rule-break"
                      className="font-geist text-[13px] font-medium text-[#353241]"
                    >
                      Break between calls
                    </label>
                    <div className="relative">
                      <select
                        id="rule-break"
                        disabled={isSaving}
                        value={bookingsState.bookingRules.breakMinutes}
                        onChange={(e) =>
                          setBookingRules({
                            ...bookingsState.bookingRules,
                            breakMinutes: Number(e.target.value),
                          })
                        }
                        className="cursor-pointer appearance-none rounded-[8px] bg-[#F5F6F9] py-1.5 pr-7 pl-2.5 font-geist text-[13px] font-medium text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {BREAK_OPTIONS.map((mins) => (
                          <option key={mins} value={mins}>
                            {mins === 0 ? 'None' : `${mins} min`}
                          </option>
                        ))}
                      </select>
                      <CaretDown
                        size={11}
                        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[#5F5F69]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rule-notice"
                      className="font-geist text-[13px] font-medium text-[#353241]"
                    >
                      Notice before a booking
                    </label>
                    <div className="relative">
                      <select
                        id="rule-notice"
                        disabled={isSaving}
                        value={bookingsState.bookingRules.noticeHours}
                        onChange={(e) =>
                          setBookingRules({
                            ...bookingsState.bookingRules,
                            noticeHours: Number(e.target.value),
                          })
                        }
                        className="cursor-pointer appearance-none rounded-[8px] bg-[#F5F6F9] py-1.5 pr-7 pl-2.5 font-geist text-[13px] font-medium text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {NOTICE_OPTIONS.map((hrs) => (
                          <option key={hrs} value={hrs}>
                            {hrs} hours
                          </option>
                        ))}
                      </select>
                      <CaretDown
                        size={11}
                        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[#5F5F69]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rule-window"
                      className="font-geist text-[13px] font-medium text-[#353241]"
                    >
                      Book up to
                    </label>
                    <div className="relative">
                      <select
                        id="rule-window"
                        disabled={isSaving}
                        value={bookingsState.bookingRules.maxDaysAhead}
                        onChange={(e) =>
                          setBookingRules({
                            ...bookingsState.bookingRules,
                            maxDaysAhead: Number(e.target.value),
                          })
                        }
                        className="cursor-pointer appearance-none rounded-[8px] bg-[#F5F6F9] py-1.5 pr-7 pl-2.5 font-geist text-[13px] font-medium text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {WINDOW_OPTIONS.map((days) => (
                          <option key={days} value={days}>
                            {days} days ahead
                          </option>
                        ))}
                      </select>
                      <CaretDown
                        size={11}
                        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[#5F5F69]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setBookingRules(RECOMMENDED_BOOKING_RULES)}
                  className="w-fit cursor-pointer font-geist text-[12px] font-medium text-[#353241] underline underline-offset-2 hover:text-[#18171D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset to recommended
                </button>
              </section>

              {/* Card: Barter collaborations (#1:4704) */}
              <section className="flex flex-col gap-2.5 rounded-[14px] border border-[#E2E0E6] bg-white p-5">
                <h2 className="font-geist text-[15px] leading-[1.3] font-semibold text-[#18171D]">
                  Barter collaborations
                </h2>
                <p className="font-geist text-[12.5px] leading-[18px] text-[#5F5F69]">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based
                  on your Instagram follower count.
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#18171D]" aria-hidden="true" />
                  <span className="font-geist text-[13px] font-semibold text-[#18171D]">
                    Available to you — under 10,000 Instagram followers
                  </span>
                </div>
                <p className="font-geist text-[12px] leading-[17px] text-[#5F5F69]">
                  AI never takes a barter call, even if your AI agent is on. You&rsquo;ll handle
                  those yourself.
                </p>
              </section>
            </div>
          </div>
        ) : (
          /* Pricing Tab Panel */
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="flex flex-col gap-5 rounded-[14px] border border-[#E2E0E6] bg-white p-5 lg:p-6">
              <div>
                <h2 className="font-geist text-[16px] font-semibold text-[#18171D]">
                  1:1 Session Pricing
                </h2>
                <p className="mt-1 font-geist text-[13px] text-[#5F5F69]">
                  Configure your standard call rate and duration for fans booking from your link.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="pricing-amount"
                    className="font-geist text-[13px] font-medium text-[#353241]"
                  >
                    Session price (INR)
                  </label>
                  <div className="flex h-[44px] items-center rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 focus-within:border-[#18171D]">
                    <span className="mr-1.5 font-geist text-[15px] font-medium text-[#5F5F69]">
                      ₹
                    </span>
                    <input
                      id="pricing-amount"
                      type="number"
                      min={0}
                      step={100}
                      disabled={isSaving}
                      value={bookingsState.pricePerSession}
                      onChange={(e) => setPricePerSession(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full font-geist text-[15px] font-semibold text-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="pricing-duration"
                    className="font-geist text-[13px] font-medium text-[#353241]"
                  >
                    Call duration
                  </label>
                  <div className="relative">
                    <select
                      id="pricing-duration"
                      disabled={isSaving}
                      value={bookingsState.sessionDurationMinutes}
                      onChange={(e) => setSessionDurationMinutes(Number(e.target.value))}
                      className="h-[44px] w-full cursor-pointer appearance-none rounded-[10px] border border-[#E2E0E6] bg-white pr-8 pl-3.5 font-geist text-[14px] font-medium text-[#18171D] focus:border-[#18171D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {DURATION_OPTIONS.map((mins) => (
                        <option key={mins} value={mins}>
                          {mins} minutes
                        </option>
                      ))}
                    </select>
                    <CaretDown
                      size={13}
                      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[#5F5F69]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] bg-[#F5F6F9] px-4 py-3 font-geist text-[12.5px] text-[#353241]">
                Fans pay{' '}
                <strong className="font-semibold">
                  ₹{bookingsState.pricePerSession.toLocaleString('en-IN')}
                </strong>{' '}
                for a{' '}
                <strong className="font-semibold">
                  {bookingsState.sessionDurationMinutes}-minute
                </strong>{' '}
                1:1 session when booking. You approve or decline every request before any charge
                finalizes.
              </div>
            </section>

            <section className="flex flex-col gap-3 rounded-[14px] border border-[#E2E0E6] bg-white p-5">
              <h3 className="font-geist text-[15px] font-semibold text-[#18171D]">
                Brand collab calls
              </h3>
              <p className="font-geist text-[12.5px] leading-[18px] text-[#5F5F69]">
                Brands requesting partnership or sponsorship calls book a dedicated intro slot and
                share campaign deliverables upfront.
              </p>
              <button
                type="button"
                disabled={saveDisabled || isSaving}
                onClick={() => executeSave({ showToast: true })}
                className={`mt-1 w-full rounded-[10px] px-4 py-2.5 font-geist text-[13px] font-semibold transition-colors ${
                  isSaving
                    ? 'cursor-wait bg-[#353241] text-white'
                    : saveDisabled
                      ? 'cursor-not-allowed bg-[#F3F2F0] text-[#A09FA8]'
                      : 'cursor-pointer bg-[#18171D] text-white hover:bg-[#2a2832]'
                }`}
              >
                {isSaving ? 'Saving…' : 'Save pricing & availability'}
              </button>
            </section>
          </div>
        )}
      </div>

      {/* Add Unavailable Days Modal (C27 #1:5949) */}
      {unavailableModalOpen ? (
        <AddUnavailableDaysModal
          existingRanges={bookingsState.unavailableRanges}
          existingBlockedDates={bookingsState.unavailableDates}
          onAddRange={addUnavailableRange}
          onClose={() => setUnavailableModalOpen(false)}
        />
      ) : null}

      {/* C41 — Unsaved Changes Guard Modal (#1:5403) */}
      {pendingLeaveAction ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171D]/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSaving) {
              setPendingLeaveAction(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unsaved-leave-title"
            className="flex max-h-[90vh] w-full max-w-[440px] flex-col gap-3.5 overflow-y-auto rounded-[18px] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
          >
            <h2
              id="unsaved-leave-title"
              className="font-geist text-[18px] leading-[1.3] font-semibold text-[#18171D]"
            >
              Save changes to availability?
            </h2>
            <p className="font-geist text-[14px] leading-[21px] text-[#5F5F69]">
              {innerTab === 'availability'
                ? 'You changed your weekly hours. If you leave now, these changes won’t be saved.'
                : 'You changed your pricing settings. If you leave now, these changes won’t be saved.'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleLeaveDiscard}
                className="cursor-pointer rounded-[10px] border border-[#E2E0E6] bg-white px-[18px] py-[11px] font-geist text-[13.5px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleLeaveSave}
                className={`rounded-[10px] px-[18px] py-[11px] font-geist text-[13.5px] leading-none font-semibold text-white transition-colors ${
                  isSaving ? 'cursor-wait bg-[#353241]' : 'cursor-pointer bg-[#18171D] hover:bg-[#2a2832]'
                }`}
              >
                {isSaving ? 'Saving…' : 'Save and leave'}
              </button>
            </div>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setPendingLeaveAction(null)}
              className="mx-auto cursor-pointer font-geist text-[13px] font-semibold text-[#353241] hover:text-[#18171D] disabled:opacity-50"
            >
              Keep editing
            </button>
          </div>
        </div>
      ) : null}

      {/* C42 — Switching Tab with Unsaved Changes Modal (#1:5639) */}
      {pendingTab ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171D]/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSaving) {
              setPendingTab(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unsaved-tab-title"
            className="flex max-h-[90vh] w-full max-w-[440px] flex-col gap-3.5 overflow-y-auto rounded-[18px] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
          >
            <h2
              id="unsaved-tab-title"
              className="font-geist text-[18px] leading-[1.3] font-semibold text-[#18171D]"
            >
              Save changes to availability?
            </h2>
            <p className="font-geist text-[14px] leading-[21px] text-[#5F5F69]">
              {pendingTab === 'pricing'
                ? 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'
                : 'You changed your pricing settings. Save them before you switch to Availability, or they’ll be lost.'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleTabDiscard}
                className="cursor-pointer rounded-[10px] border border-[#E2E0E6] bg-white px-[18px] py-[11px] font-geist text-[13.5px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleTabSave}
                className={`rounded-[10px] px-[18px] py-[11px] font-geist text-[13.5px] leading-none font-semibold text-white transition-colors ${
                  isSaving ? 'cursor-wait bg-[#353241]' : 'cursor-pointer bg-[#18171D] hover:bg-[#2a2832]'
                }`}
              >
                {isSaving ? 'Saving…' : 'Save availability'}
              </button>
            </div>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setPendingTab(null)}
              className="mx-auto cursor-pointer font-geist text-[13px] font-semibold text-[#353241] hover:text-[#18171D] disabled:opacity-50"
            >
              {innerTab === 'availability' ? 'Stay on Availability' : 'Stay on Pricing'}
            </button>
          </div>
        </div>
      ) : null}

      {/* C40b — Changes Saved Green Toast (#1:5395) */}
      {savedToast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-[12px] bg-[#2E9260] px-4 py-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
        >
          <Check size={16} weight="bold" className="shrink-0 text-white" aria-hidden="true" />
          <span className="font-geist text-[13px] leading-[18px] font-medium">
            Availability saved · Your booked calls stay as they are
          </span>
          <button
            type="button"
            onClick={dismissSavedToast}
            aria-label="Dismiss saved notification"
            className="-mr-1 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
