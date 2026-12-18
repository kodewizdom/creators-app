import { useEffect, useState } from 'react';
import { Check, Wallet, X } from '@phosphor-icons/react';
import type { CallRequest } from '../../context/AppContext';

const DECLINE_REASONS = [
  'I’m not available then',
  'Not something I offer',
  'Fully booked this week',
  'Other',
] as const;

const MAX_DECLINE_MESSAGE_LENGTH = 300;

interface DeclineCallModalProps {
  call: CallRequest;
  onCancel: () => void;
  onConfirmDecline: (details: {
    reason: string;
    message: string;
    sendBookingLink: boolean;
  }) => void;
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || trimmed;
}

export function DeclineCallModal({
  call,
  onCancel,
  onConfirmDecline,
}: DeclineCallModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>(DECLINE_REASONS[0]);
  const [message, setMessage] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const firstName = getFirstName(call.fanName);
  const formattedAmount = `₹${call.amount.toLocaleString('en-IN')}`;
  const scheduleSummary =
    call.modalScheduleLabel ??
    `${call.scheduledAt} · ${call.callType === 'voice' ? 'Voice' : 'Video'} · ${call.durationMinutes} min · ${formattedAmount}`;

  const refundText =
    firstName.toLowerCase() === 'priya'
      ? `${firstName} gets her ${formattedAmount} back automatically. The slot opens up for others.`
      : `${firstName} gets ${formattedAmount} back automatically. The slot opens up for others.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171D]/[0.45] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decline-modal-title"
    >
      <button
        type="button"
        aria-label="Close decline request modal"
        onClick={onCancel}
        className="fixed inset-0 cursor-default"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[560px] flex-col gap-[16px] overflow-y-auto rounded-[18px] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.20)] sm:gap-[18px] sm:p-[28px]">
        {/* Header (#1:2784) */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2
              id="decline-modal-title"
              className="font-geist text-[19px] leading-[1.25] font-semibold text-[#18171D]"
            >
              Decline {firstName}’s request?
            </h2>
            <p className="font-geist text-[13px] leading-[1.4] font-normal text-[#5F5F69]">
              {scheduleSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#5F5F69] transition-colors hover:bg-[#F5F6F9] hover:text-[#18171D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
          >
            <X size={15} weight="regular" aria-hidden="true" />
          </button>
        </div>

        {/* Reason chips (#1:2789) */}
        <div className="flex flex-col gap-2">
          <span className="font-geist text-[13px] font-semibold text-[#353241]">Reason</span>
          <div className="flex flex-wrap gap-2">
            {DECLINE_REASONS.map((reason) => {
              const isSelected = selectedReason === reason;
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  aria-pressed={isSelected}
                  className={`inline-flex cursor-pointer items-center rounded-full px-3 py-[7px] font-geist text-[13px] leading-none font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] ${
                    isSelected
                      ? 'border border-[#18171D] bg-[#18171D] text-white'
                      : 'border border-[#E2E0E6] bg-white text-[#353241] hover:bg-[#FAFAF8]'
                  }`}
                >
                  {reason}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional message field (#1:2800) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="decline-fan-message"
            className="flex items-center gap-1.5 font-geist text-[13px] font-semibold text-[#353241]"
          >
            <span>Message for {firstName}</span>
            <span className="font-normal text-[#8A8A96]">(optional)</span>
          </label>
          <p className="font-geist text-[12px] leading-[17px] text-[#5F5F69]">
            {firstName} will see this. A short note on why helps.
          </p>

          <div className="mt-0.5 flex flex-col gap-2 rounded-[10px] border-[1.5px] border-[#18171D] bg-white px-[14px] pt-3 pb-2.5 focus-within:ring-2 focus-within:ring-[#18171D]/10">
            <textarea
              id="decline-fan-message"
              rows={3}
              maxLength={MAX_DECLINE_MESSAGE_LENGTH}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
              className="w-full resize-none border-0 bg-transparent p-0 font-geist text-[14px] leading-[21px] text-[#18171D] placeholder:text-[#A09FA8] focus:outline-none"
            />
            <div className="flex justify-end">
              <span className="font-geist text-[11px] font-normal text-[#8A8A96]">
                {message.length} / {MAX_DECLINE_MESSAGE_LENGTH}
              </span>
            </div>
          </div>
        </div>

        {/* Send booking link checkbox (#1:2812) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={sendBookingLink}
          onClick={() => setSendBookingLink((prev) => !prev)}
          className="flex w-full cursor-pointer items-start gap-2.5 text-left focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
        >
          <span
            className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
              sendBookingLink
                ? 'border-[#18171D] bg-[#18171D] text-white'
                : 'border-[#D8D5CF] bg-white text-transparent'
            }`}
          >
            <Check size={11} weight="bold" aria-hidden="true" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-geist text-[14px] leading-[1.35] font-medium text-[#18171D]">
              Send my booking link so {firstName} can pick another time
            </span>
            <span className="font-geist text-[12px] leading-[1.4] text-[#5F5F69]">
              They’ll see your open times for the next 30 days.
            </span>
          </span>
        </button>

        {/* Refund guarantee info box (#1:2818) */}
        <div className="flex items-center gap-2 rounded-[10px] bg-[#F5F6F9] px-3 py-2.5">
          <Wallet size={14} weight="regular" className="shrink-0 text-[#353241]" aria-hidden="true" />
          <p className="font-geist text-[12px] leading-[17px] text-[#353241]">{refundText}</p>
        </div>

        {/* Footer (#1:2821) */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirmDecline({
                reason: selectedReason,
                message: message.trim(),
                sendBookingLink,
              })
            }
            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-[#D94848] px-[18px] py-[11px] font-geist text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#BE2828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94848]"
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  );
}
