import { useEffect } from 'react';
import { Calendar, Check, Clock, Phone, VideoCamera, Wallet, X } from '@phosphor-icons/react';
import type { CallRequest } from '../../context/AppContext';

interface CallRequestDetailsDrawerProps {
  call: CallRequest | null;
  onClose: () => void;
  onAccept: (call: CallRequest) => void;
  onDecline: (call: CallRequest) => void;
  onCancelUpcoming: (call: CallRequest) => void;
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || trimmed;
}

export function CallRequestDetailsDrawer({
  call,
  onClose,
  onAccept,
  onDecline,
  onCancelUpcoming,
}: CallRequestDetailsDrawerProps) {
  useEffect(() => {
    if (!call) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [call, onClose]);

  if (!call) return null;

  const firstName = getFirstName(call.fanName);
  const isPending = call.status === 'pending';
  const isUpcoming = call.status === 'upcoming';
  const isRefunded = call.status === 'declined' || call.status === 'cancelled';

  const paymentValue = isRefunded
    ? `₹${call.amount.toLocaleString('en-IN')} refunded`
    : `₹${call.amount.toLocaleString('en-IN')} paid`;

  const paymentHelper = isPending
    ? `Held safely until you accept. Refunded to ${firstName} automatically if you decline.`
    : isUpcoming
      ? 'Payment confirmed. Payout releases after the call completes.'
      : `Refunded automatically back to ${firstName}.`;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fan-request-drawer-title"
    >
      {/* Dimmed Scrim (#1:2205) */}
      <button
        type="button"
        aria-label="Close request details panel"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[#18171D]/[0.22]"
      />

      {/* Slide-over Side Panel (#1:2206) */}
      <aside className="relative z-10 flex h-screen w-full max-w-[500px] flex-col gap-[20px] overflow-y-auto bg-white p-6 shadow-[-8px_0_32px_rgba(0,0,0,0.16)] sm:rounded-l-[16px] sm:p-[28px]">
        {/* Header (#1:2207) */}
        <div className="flex items-start gap-3.5">
          {call.avatarUrl ? (
            <img
              src={call.avatarUrl}
              alt={call.fanName}
              className="h-[52px] w-[52px] shrink-0 rounded-full bg-[#F5F6F9] object-cover"
            />
          ) : (
            <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[#F5F6F9] font-geist text-[20px] font-semibold text-[#353241]">
              {firstName.charAt(0).toUpperCase()}
            </span>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2
              id="fan-request-drawer-title"
              className="font-geist text-[19px] leading-[1.25] font-semibold text-[#18171D]"
            >
              {call.fanName}
            </h2>
            <p className="font-geist text-[13px] leading-[1.4] font-normal text-[#5F5F69]">
              {call.fanHandle}
              {call.memberSince ? ` · ${call.memberSince}` : ''}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {call.bookingHistoryLabel ? (
                <span className="inline-flex items-center rounded-full bg-[#F5F6F9] px-2.5 py-1 font-geist text-[11px] font-medium text-[#353241]">
                  {call.bookingHistoryLabel}
                </span>
              ) : null}

              {isPending && call.respondByLabel ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E5] px-2.5 py-1 font-geist text-[11px] font-medium text-[#B06810]">
                  <Clock size={11} weight="regular" aria-hidden="true" />
                  <span>{call.respondByLabel}</span>
                </span>
              ) : null}

              {isUpcoming ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAFAF0] px-2.5 py-1 font-geist text-[11px] font-medium text-[#1A9E58]">
                  <Check size={11} weight="bold" aria-hidden="true" />
                  <span>Confirmed · Upcoming</span>
                </span>
              ) : null}

              {isRefunded ? (
                <span className="inline-flex items-center rounded-full bg-[#FFF0F0] px-2.5 py-1 font-geist text-[11px] font-medium text-[#9C2226]">
                  {call.status === 'declined' ? 'Declined · Refunded' : 'Cancelled · Refunded'}
                </span>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#5F5F69] transition-colors hover:bg-[#F5F6F9] hover:text-[#18171D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
          >
            <X size={16} weight="regular" aria-hidden="true" />
          </button>
        </div>

        {/* Divider (#1:2220) */}
        <div className="h-px w-full shrink-0 bg-[#E2E0E6]" aria-hidden="true" />

        {/* Details (#1:2221) */}
        <div className="flex flex-col gap-[14px]">
          {/* Call */}
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F5F6F9] text-[#353241]">
              {call.callType === 'voice' ? (
                <Phone size={15} weight="regular" aria-hidden="true" />
              ) : (
                <VideoCamera size={15} weight="regular" aria-hidden="true" />
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-geist text-[12px] font-normal text-[#5F5F69]">Call</span>
              <span className="font-geist text-[14px] font-semibold text-[#18171D]">
                {call.callType === 'voice' ? 'Voice call' : 'Video call'} · {call.durationMinutes}{' '}
                min
              </span>
            </div>
          </div>

          {/* When */}
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F5F6F9] text-[#353241]">
              <Calendar size={15} weight="regular" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-geist text-[12px] font-normal text-[#5F5F69]">When</span>
              <span className="font-geist text-[14px] font-semibold text-[#18171D]">
                {call.scheduledFullLabel ?? call.scheduledAt}
              </span>
              {isPending && call.slotConflictNote ? (
                <p className="mt-0.5 font-geist text-[12px] leading-[17px] text-[#8A8A96]">
                  1 other request for this time — the first one you accept gets the slot
                </p>
              ) : null}
            </div>
          </div>

          {/* Payment */}
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F5F6F9] text-[#353241]">
              <Wallet size={15} weight="regular" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-geist text-[12px] font-normal text-[#5F5F69]">Payment</span>
              <span className="font-geist text-[14px] font-semibold text-[#18171D]">
                {paymentValue}
              </span>
              <p className="mt-0.5 font-geist text-[12px] leading-[17px] text-[#8A8A96]">
                {paymentHelper}
              </p>
            </div>
          </div>
        </div>

        {/* Message from fan (#1:2242) */}
        <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#F5F6F9] px-4 py-[14px]">
          <span className="font-geist text-[12px] font-semibold text-[#5F5F69]">
            Message from {firstName}
          </span>
          <p className="font-geist text-[14px] leading-[21px] font-normal text-[#353241]">
            {call.fullMessage ?? call.topic}
          </p>
          {call.declineReason ? (
            <p className="mt-1 border-t border-[#E2E0E6] pt-2 font-geist text-[12px] text-[#5F5F69]">
              Decline reason: <span className="font-medium text-[#18171D]">{call.declineReason}</span>
              {call.declineMessage ? ` — "${call.declineMessage}"` : ''}
            </p>
          ) : null}
        </div>

        {/* Push footer to bottom (#1:2245) */}
        <div className="flex-1" />

        {/* Footer (#1:2246) */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E2E0E6] pt-4">
          {isPending ? (
            <>
              <button
                type="button"
                onClick={() => onDecline(call)}
                className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#D94848] bg-white px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-[#D94848] transition-colors hover:bg-[#FFF5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94848]"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => onAccept(call)}
                className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-[#18171D] px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
              >
                Accept
              </button>
            </>
          ) : isUpcoming ? (
            <>
              <button
                type="button"
                onClick={() => onCancelUpcoming(call)}
                className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#D94848] bg-white px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-[#D94848] transition-colors hover:bg-[#FFF5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94848]"
              >
                Cancel call
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-[#18171D] px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
              >
                Close
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-[#18171D] px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832]"
            >
              Close
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
