import { useEffect, useState } from 'react';
import { Phone, VideoCamera, X } from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import { sortUpcomingCalls } from '../../utils/bookingSort';

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || trimmed;
}

export function CallNotificationBanner() {
  const { bookingsState, callNotificationMode, setCallNotificationMode, openCallSession } =
    useApp();
  const [snoozeToast, setSnoozeToast] = useState(false);

  useEffect(() => {
    if (!snoozeToast) return;
    const timer = window.setTimeout(() => setSnoozeToast(false), 3000);
    return () => window.clearTimeout(timer);
  }, [snoozeToast]);

  if (!callNotificationMode) {
    if (!snoozeToast) return null;
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed top-5 right-5 z-40 rounded-[12px] border border-[#E2E0E6] bg-white px-3.5 py-2.5 font-geist text-[12.5px] font-medium text-[#18171D] shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:top-6 sm:right-6"
      >
        We’ll remind you again 5 minutes before Kabir’s call.
      </div>
    );
  }

  const sortedUpcomingCalls = sortUpcomingCalls(
    bookingsState.bookings.filter((b) => b.status === 'upcoming'),
  );
  const featuredCall =
    sortedUpcomingCalls[0] ??
    bookingsState.bookings.find((b) => b.id === 'call-kabir') ??
    bookingsState.bookings[0];

  const fanName = featuredCall?.fanName ?? 'Kabir Singh';
  const firstName = getFirstName(fanName);
  const avatarUrl = featuredCall?.avatarUrl ?? '/images/call-avatar-kabir-480190.png';
  const callTypeLabel = featuredCall?.callType === 'voice' ? 'Voice' : 'Video';
  const durationMinutes = featuredCall?.durationMinutes ?? 30;
  const targetCallId = featuredCall?.id ?? 'call-kabir';
  const isStarted = callNotificationMode === 'started';

  const handleDismiss = () => {
    setCallNotificationMode(null);
  };

  const handleRemindLater = () => {
    setCallNotificationMode(null);
    setSnoozeToast(true);
  };

  const handleJoinAction = () => {
    setCallNotificationMode(null);
    openCallSession(targetCallId, isStarted ? 'live' : 'lobby');
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label={isStarted ? 'Call started notification' : 'Upcoming call reminder'}
      className="fixed top-4 right-4 z-40 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-[16px] border border-[#E2E0E6] bg-white p-4 shadow-[0_12px_32px_rgba(0,0,0,0.18)] sm:top-6 sm:right-6"
    >
      {/* Header Row (#1:3738 / #1:3853) */}
      <div className="flex items-start gap-3">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={fanName}
            className="h-10 w-10 shrink-0 rounded-full bg-[#F5F6F9] object-cover"
          />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F6F9] font-geist text-[15px] font-semibold text-[#353241]">
            {firstName.charAt(0).toUpperCase()}
          </span>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {isStarted ? (
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#D94848]"
                aria-hidden="true"
              />
              <span className="font-geist text-[11px] font-semibold tracking-[0.036em] text-[#BE2828] uppercase">
                LIVE NOW
              </span>
            </div>
          ) : (
            <span className="font-geist text-[11px] font-semibold tracking-[0.036em] text-[#5F5F69] uppercase">
              STARTS IN 10 MIN
            </span>
          )}

          <p className="font-geist text-[15px] leading-[1.3] font-semibold text-[#18171D]">
            {isStarted
              ? `${firstName} is waiting — your call has started`
              : `Your call with ${firstName} is coming up`}
          </p>

          <p className="font-geist text-[12px] leading-[1.35] font-normal text-[#5F5F69]">
            {fanName} · {callTypeLabel} · {durationMinutes} min
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss call notification"
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#8A8A96] transition-colors hover:bg-[#F5F6F9] hover:text-[#18171D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#18171D]"
        >
          <X size={14} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Actions Row (#1:3747 / #1:3863) */}
      <div className="flex items-center gap-2">
        {isStarted ? (
          <>
            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
            >
              Dismiss
            </button>

            <button
              type="button"
              onClick={handleJoinAction}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#D94848] px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#BE2828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94848]"
            >
              {featuredCall?.callType === 'voice' ? (
                <Phone size={13} weight="regular" aria-hidden="true" />
              ) : (
                <VideoCamera size={13} weight="regular" aria-hidden="true" />
              )}
              <span>Join now</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleRemindLater}
              className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white px-3 py-2 font-geist text-[12.5px] leading-none font-semibold whitespace-nowrap text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
            >
              Remind me in 5 min
            </button>

            <button
              type="button"
              onClick={handleJoinAction}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#18171D] px-3 py-2 font-geist text-[12.5px] leading-none font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
            >
              {featuredCall?.callType === 'voice' ? (
                <Phone size={13} weight="regular" aria-hidden="true" />
              ) : (
                <VideoCamera size={13} weight="regular" aria-hidden="true" />
              )}
              <span>Open lobby</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
