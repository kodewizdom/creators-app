import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Broadcast,
  Calendar,
  CaretRight,
  Check,
  Clock,
  DotsThree,
  Phone,
  Sparkle,
  TrendUp,
  VideoCamera,
  X,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { CallRequestDetailsDrawer } from '../components/bookings/CallRequestDetailsDrawer';
import { DeclineCallModal } from '../components/bookings/DeclineCallModal';
import {
  UpcomingMoreMenu,
  type UpcomingMenuAnchor,
} from '../components/bookings/UpcomingMoreMenu';
import { computeUpcomingMenuPosition } from '../components/bookings/upcomingMenuPosition';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ROUTES, useApp, type CallRequest } from '../context/AppContext';
import { sortUpcomingCalls } from '../utils/bookingSort';

const KPI_SUMMARY_CARDS = [
  { id: 'streams', label: 'Total live streams', value: '1,000', delta: '+12' },
  { id: 'video', label: 'Total video calls', value: '1,000', delta: '+12' },
  { id: 'audio', label: 'Total audio calls', value: '1,000', delta: '+12' },
  { id: 'bookings', label: 'Total bookings', value: '1,000', delta: '+12' },
] as const;

interface ActionToastState {
  message: string;
  undoSnapshot?: CallRequest[];
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || trimmed;
}

export function BookingsPage() {
  const navigate = useNavigate();
  const {
    bookingsState,
    callsPreviewMode,
    updateBookingStatus,
    declineBooking,
    cancelAllUpcomingCalls,
    restoreBookingSnapshot,
    openCallSession,
  } = useApp();

  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState<UpcomingMenuAnchor | null>(null);
  const [showPastCalls, setShowPastCalls] = useState(false);
  const [showBrandAiNotice, setShowBrandAiNotice] = useState(false);
  const [actionToast, setActionToast] = useState<ActionToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((toast: ActionToastState) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setActionToast(toast);
    toastTimerRef.current = window.setTimeout(() => {
      setActionToast(null);
      toastTimerRef.current = null;
    }, 6500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setActionToast(null);
  }, []);

  const isIntro = !bookingsState.bookingsSetupComplete;
  const pendingCalls = bookingsState.bookings.filter((b) => b.status === 'pending');
  const upcomingCalls = sortUpcomingCalls(
    bookingsState.bookings.filter((b) => b.status === 'upcoming'),
  );
  const pastCalls = bookingsState.bookings.filter(
    (b) => b.status === 'declined' || b.status === 'cancelled' || b.status === 'completed',
  );
  const nextUpcomingCall = upcomingCalls[0] ?? null;

  const selectedCall =
    selectedCallId !== null
      ? (bookingsState.bookings.find((b) => b.id === selectedCallId) ?? null)
      : null;

  const stepsCompleted = bookingsState.bookingsSetupComplete ? 1 : 0;

  const handleAcceptCall = (call: CallRequest) => {
    const snapshot = bookingsState.bookings.map((item) => ({ ...item }));
    updateBookingStatus(call.id, 'upcoming');
    setSelectedCallId(null);
    showToast({
      message: `Call accepted · ${call.fanName} added to Upcoming`,
      undoSnapshot: snapshot,
    });
  };

  const handleOpenDecline = (call: CallRequest) => {
    setMoreMenuAnchor(null);
    setDeclineTarget(call);
  };

  const handleConfirmDecline = (details: {
    reason: string;
    message: string;
    sendBookingLink: boolean;
  }) => {
    if (!declineTarget) return;
    const target = declineTarget;
    const snapshot = bookingsState.bookings.map((item) => ({ ...item }));
    declineBooking(target.id, details);
    setDeclineTarget(null);
    if (selectedCallId === target.id) {
      setSelectedCallId(null);
    }

    const firstName = getFirstName(target.fanName);
    const formattedAmount = `₹${target.amount.toLocaleString('en-IN')}`;
    showToast({
      message: `Request declined · ${firstName} is refunded ${formattedAmount}`,
      undoSnapshot: snapshot,
    });
  };

  const handleCancelUpcomingCall = (call: CallRequest) => {
    const snapshot = bookingsState.bookings.map((item) => ({ ...item }));
    updateBookingStatus(call.id, 'cancelled');
    setMoreMenuAnchor(null);
    if (selectedCallId === call.id) {
      setSelectedCallId(null);
    }
    const firstName = getFirstName(call.fanName);
    const formattedAmount = `₹${call.amount.toLocaleString('en-IN')}`;
    showToast({
      message: `Call cancelled · ${firstName} is refunded ${formattedAmount}`,
      undoSnapshot: snapshot,
    });
  };

  const handleCancelAllUpcoming = () => {
    if (upcomingCalls.length === 0) return;
    const snapshot = bookingsState.bookings.map((item) => ({ ...item }));
    const count = upcomingCalls.length;
    cancelAllUpcomingCalls();
    setSelectedCallId(null);
    showToast({
      message: `Cancelled ${count} upcoming ${count === 1 ? 'call' : 'calls'} · Refunds issued automatically`,
      undoSnapshot: snapshot,
    });
  };

  const handleUndoToast = () => {
    if (actionToast?.undoSnapshot) {
      restoreBookingSnapshot(actionToast.undoSnapshot);
    }
    dismissToast();
  };

  const handleToggleMoreMenu = (
    call: CallRequest,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    if (moreMenuAnchor?.call.id === call.id) {
      setMoreMenuAnchor(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const pos = computeUpcomingMenuPosition(rect);
    setMoreMenuAnchor({
      call,
      top: pos.top,
      left: pos.left,
    });
  };

  return (
    <DashboardLayout
      title="Bookings"
      subtitle={
        isIntro
          ? 'Get booked for 1:1 calls by fans and brands.'
          : 'Manage 1:1 call requests from fans and brands, and your upcoming calls.'
      }
      activeNav="bookings"
      headerRight={
        !isIntro ? (
          <button
            type="button"
            onClick={() => navigate(ROUTES.bookingsAvailability)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#E2E0E6] bg-white px-4 py-2.5 font-geist text-[13.5px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
          >
            <Calendar size={15} weight="regular" aria-hidden="true" />
            <span>Manage availability &amp; Pricing</span>
          </button>
        ) : undefined
      }
    >
      {isIntro ? (
        <div className="flex flex-col gap-4 lg:gap-5">
          {/* C0 Hero Banner (#1:4434) */}
          <section className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[20px] bg-[#18171D] px-6 py-6 text-white sm:px-9 sm:py-7 lg:flex-row lg:gap-8 lg:rounded-[24px] lg:px-12 lg:py-9">
            <div className="relative z-10 flex max-w-[510px] flex-1 flex-col items-start gap-3.5 lg:gap-4">
              <span className="font-geist text-[11px] leading-[14px] font-semibold tracking-[0.16em] text-[#AAA8B4] uppercase">
                BOOKINGS · 1:1 CALLS
              </span>

              <h2 className="font-geist text-[26px] leading-[1.18] font-semibold tracking-[-0.02em] text-white sm:text-[32px] lg:text-[34px] xl:text-[38px] xl:leading-[46px]">
                Get paid for your time,
                <br />
                and let brands come to you
              </h2>

              <p className="max-w-[490px] font-geist text-[13.5px] leading-[1.55] font-normal text-[#C8C7D0] sm:text-[14.5px] lg:text-[15.5px] lg:leading-[24px]">
                Fans book paid video or voice calls with you. Brands book calls to talk collabs.
                You set the hours and prices — and approve every request.
              </p>

              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.bookingsAvailability)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-white px-[20px] py-[12px] font-geist text-[14px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-[22px] lg:py-[14px] lg:text-[15px]"
                >
                  <span>Set up bookings</span>
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>

              <p className="font-geist text-[12px] leading-[17px] font-normal text-[#9695A0] lg:text-[13px]">
                Takes about 3 minutes. Nothing goes live until you share your link.
              </p>
            </div>

            {/* Hero Artwork Visual (#1:4444) */}
            <div className="relative flex h-[225px] w-[280px] shrink-0 items-center justify-center sm:h-[250px] sm:w-[320px] lg:h-[270px] lg:w-[340px]">
              <img
                src="/images/bookings-hero-visual.png"
                alt="Preview of an incoming 1:1 call request from Priya Sharma for ₹1,500 and a Nike wants a collab call pill"
                className="h-full w-full scale-[1.22] object-contain select-none"
              />
            </div>
          </section>

          {/* Get Started Card (#1:4464) */}
          <section className="overflow-hidden rounded-[18px] border border-[#E2E0E6] bg-white lg:rounded-[20px]">
            {/* Card Header (#1:4465) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0E6] px-5 py-3.5 sm:px-7 lg:py-[16px]">
              <span className="font-geist text-[11px] leading-[14px] font-semibold tracking-[0.13em] text-[#5F5F69] uppercase lg:text-[12px]">
                GET STARTED · 2 STEPS + 1 OPTIONAL
              </span>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span
                    className={`h-[4px] w-[28px] rounded-[2px] ${
                      stepsCompleted >= 1 ? 'bg-[#18171D]' : 'bg-[#E2E0E6]'
                    }`}
                  />
                  <span
                    className={`h-[4px] w-[28px] rounded-[2px] ${
                      stepsCompleted >= 2 ? 'bg-[#18171D]' : 'bg-[#E2E0E6]'
                    }`}
                  />
                </div>
                <span className="font-geist text-[12px] font-medium text-[#5F5F69]">
                  {stepsCompleted} of 2 done
                </span>
              </div>
            </div>

            {/* Steps Grid (#1:4472) */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Step 1 (#1:4473) */}
              <div className="flex flex-col items-start gap-2.5 border-b border-[#E2E0E6] px-5 py-5 sm:px-7 lg:py-6 md:border-r md:border-b-0">
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[#F5F6F9] font-geist text-[13px] font-semibold text-[#353241]">
                  {bookingsState.bookingsSetupComplete ? (
                    <Check size={15} weight="bold" className="text-[#2E9260]" aria-hidden="true" />
                  ) : (
                    '1'
                  )}
                </span>

                <h3 className="font-geist text-[16px] leading-[1.3] font-semibold text-[#18171D] lg:text-[17px]">
                  Set your hours &amp; prices
                </h3>

                <p className="max-w-[440px] flex-1 font-geist text-[13.5px] leading-[1.5] font-normal text-[#5F5F69] lg:text-[14px] lg:leading-[21px]">
                  Pick when people can book you and what each call costs — all on one page.
                </p>

                <div className="pt-1.5">
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.bookingsAvailability)}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#18171D] px-4 py-2.5 font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                  >
                    <Calendar size={15} weight="regular" aria-hidden="true" />
                    <span>Get started</span>
                  </button>
                </div>
              </div>

              {/* Step 2 Optional (#1:4482) */}
              <div className="flex flex-col items-start gap-2.5 px-5 py-5 sm:px-7 lg:py-6">
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[#F5F6F9] font-geist text-[13px] font-semibold text-[#353241]">
                  2
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-geist text-[16px] leading-[1.3] font-semibold text-[#18171D] lg:text-[17px]">
                    Let AI take brand calls
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-[#F5F6F9] px-2.5 py-0.5 font-geist text-[11px] font-medium text-[#353241]">
                    Optional
                  </span>
                </div>

                <p className="max-w-[440px] font-geist text-[13.5px] leading-[1.5] font-normal text-[#5F5F69] lg:text-[14px] lg:leading-[21px]">
                  Your AI agent talks in your voice, finds out budget and timeline, and sends you a
                  summary.
                </p>

                <div className="mt-auto flex items-center gap-1.5 pt-1 font-geist text-[12px] text-[#6C6C77]">
                  <Sparkle size={13} weight="fill" className="text-[#592EFF]" aria-hidden="true" />
                  <span>Available once bookings hours are configured</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* C1 — Calls: Landing (Fans) (#1:1651) & C32 After Decline (#1:2252) */
        <div className="flex flex-col gap-5 pb-12">
          {/* Top 4 KPI Summary Cards (#1:1727) */}
          <section
            aria-label="Booking summary metrics"
            className="border-b border-[#EDEDED] pb-5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {KPI_SUMMARY_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col justify-between gap-3.5 rounded-[7px] border border-[#EDEDED] bg-white px-[10px] pt-[10px] pb-[16px]"
                >
                  <div className="flex items-center gap-2 rounded-[4px] bg-[#F5F5F5] p-1.5">
                    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[4px] bg-[#E5DEEB] text-[#353241]">
                      <Broadcast size={15} weight="regular" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-geist text-[13px] leading-[1.3] font-normal text-[#757575]">
                        {card.label}
                      </span>
                      <span className="font-geist text-[17px] leading-[1.35] font-semibold text-black">
                        {card.value}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 px-0.5">
                    <TrendUp size={15} weight="regular" className="shrink-0 text-[#339933]" aria-hidden="true" />
                    <span className="font-geist text-[13px] leading-[1.3] font-normal">
                      <span className="font-medium text-[#353241]">{card.delta}</span>{' '}
                      <span className="text-[#929292]">from last week</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Body (#1:1774) */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Left Column (#1:1775) */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {/* Toggle Row (#1:1776) */}
              <div className="flex items-center justify-between gap-3">
                {showPastCalls ? (
                  <span className="font-geist text-[11px] font-semibold tracking-[0.055em] text-[#5F5F69] uppercase">
                    Viewing past &amp; refunded calls
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setShowPastCalls((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 font-geist text-[13px] font-medium text-[#353241] transition-colors hover:text-[#18171D] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                >
                  <span>
                    {showPastCalls
                      ? 'Back to active calls'
                      : pastCalls.length > 0
                        ? `Past calls (${pastCalls.length})`
                        : 'Past calls'}
                  </span>
                  <CaretRight size={12} weight="bold" aria-hidden="true" />
                </button>
              </div>

              {showPastCalls ? (
                <section aria-label="Past and refunded calls" className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <h2 className="font-geist text-[11px] font-semibold tracking-[0.055em] text-[#5F5F69] uppercase">
                      PAST &amp; REFUNDED CALLS
                    </h2>
                    <span className="rounded-full bg-[#F5F6F9] px-[7px] py-[2px] font-geist text-[11px] font-semibold text-[#18171D]">
                      {pastCalls.length}
                    </span>
                  </div>

                  {pastCalls.length === 0 ? (
                    <div className="rounded-[14px] border border-[#E2E0E6] bg-[#FAFAF8] p-5 font-geist text-[13px] text-[#5F5F69]">
                      No past, declined, or cancelled calls yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E2E0E6] rounded-[14px] border border-[#E2E0E6] bg-white">
                      {pastCalls.map((call) => (
                        <div
                          key={call.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {call.avatarUrl ? (
                              <img
                                src={call.avatarUrl}
                                alt={call.fanName}
                                className="h-7 w-7 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5F6F9] font-geist text-[12px] font-semibold text-[#353241]">
                                {call.fanName.charAt(0)}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-geist text-[14px] font-semibold text-[#18171D]">
                                  {call.fanName}
                                </span>
                                <span className="inline-flex items-center rounded-full bg-[#FFF0F0] px-2 py-0.5 font-geist text-[11px] font-medium text-[#9C2226]">
                                  {call.status === 'declined'
                                    ? `Declined · Refunded ₹${call.amount.toLocaleString('en-IN')}`
                                    : call.status === 'cancelled'
                                      ? `Cancelled · Refunded ₹${call.amount.toLocaleString('en-IN')}`
                                      : 'Completed'}
                                </span>
                              </div>
                              <p className="mt-0.5 font-geist text-[12.5px] text-[#5F5F69]">
                                {call.scheduledAt} ·{' '}
                                {call.callType === 'voice' ? 'Voice' : 'Video'} ·{' '}
                                {call.durationMinutes} min
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCallId(call.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#E2E0E6] bg-white px-3 py-1.5 font-geist text-[12.5px] font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8]"
                            >
                              <span>View details</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <>
                  {/* Needs Your Response (#1:1781) */}
                  <section aria-label="Needs your response" className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h2 className="font-geist text-[11px] font-semibold tracking-[0.055em] text-[#5F5F69] uppercase">
                          NEEDS YOUR RESPONSE
                        </h2>
                        <span className="rounded-full bg-[#F5F6F9] px-[7px] py-[2px] font-geist text-[11px] font-semibold text-[#18171D]">
                          {pendingCalls.length}
                        </span>
                      </div>

                      <span className="font-geist text-[12px] font-normal text-[#8A8A96]">
                        Unanswered requests expire after 48h, or 2h before the call
                      </span>
                    </div>

                    {pendingCalls.length === 0 ? (
                      <div className="rounded-[14px] border border-[#E2E0E6] bg-[#FAFAF8] p-5 font-geist text-[13px] text-[#5F5F69]">
                        You’re all caught up — no pending call requests right now.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {pendingCalls.map((call) => {
                          const isSelected = selectedCallId === call.id;
                          return (
                            <article
                              key={call.id}
                              className={`flex flex-col gap-[14px] rounded-[14px] bg-white p-[18px] transition-colors sm:p-[20px] ${
                                isSelected
                                  ? 'border-[1.5px] border-[#18171D]'
                                  : 'border border-[#E2E0E6]'
                              }`}
                            >
                              {/* Top Row (#1:1789) */}
                              <div className="flex items-start justify-between gap-3.5">
                                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                                  {call.avatarUrl ? (
                                    <img
                                      src={call.avatarUrl}
                                      alt={call.fanName}
                                      className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-[#FFE8CC] object-cover"
                                    />
                                  ) : (
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFE8CC] font-geist text-[11px] font-semibold text-[#353241]">
                                      {call.fanName.charAt(0)}
                                    </span>
                                  )}

                                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedCallId(call.id)}
                                        className="cursor-pointer text-left font-geist text-[15px] leading-tight font-semibold text-[#18171D] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                      >
                                        {call.fanName}
                                      </button>

                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F6F9] px-2.5 py-[3px] font-geist text-[11px] font-medium text-[#353241]">
                                        {call.callType === 'voice' ? (
                                          <Phone size={11} weight="regular" aria-hidden="true" />
                                        ) : (
                                          <VideoCamera size={11} weight="regular" aria-hidden="true" />
                                        )}
                                        <span>
                                          {call.callType === 'voice' ? 'Voice' : 'Video'} ·{' '}
                                          {call.durationMinutes} min
                                        </span>
                                      </span>
                                    </div>

                                    <p className="font-geist text-[13px] font-normal text-[#5F5F69]">
                                      {call.fanHandle}
                                      {call.bookingHistoryLabel
                                        ? ` · ${call.bookingHistoryLabel}`
                                        : ''}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-1.5">
                                  <span className="font-geist text-[15px] leading-tight font-semibold text-[#18171D]">
                                    ₹{call.amount.toLocaleString('en-IN')}
                                  </span>

                                  {call.respondByLabel ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E5] px-2.5 py-[3px] font-geist text-[11px] font-medium text-[#B06810]">
                                      <Clock size={11} weight="regular" aria-hidden="true" />
                                      <span>{call.respondByLabel}</span>
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              {/* Meta (#1:1804) */}
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-1.5 font-geist text-[13px] font-medium text-[#353241]">
                                  <Calendar
                                    size={14}
                                    weight="regular"
                                    className="shrink-0 text-[#5F5F69]"
                                    aria-hidden="true"
                                  />
                                  <span>{call.scheduledAt}</span>
                                </div>

                                {call.slotConflictNote ? (
                                  <div className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-[6px] bg-[#F5F6F9] px-2 py-1 font-geist text-[11px] font-medium text-[#353241]">
                                    <Clock
                                      size={11}
                                      weight="regular"
                                      className="shrink-0 text-[#5F5F69]"
                                      aria-hidden="true"
                                    />
                                    <span>{call.slotConflictNote}</span>
                                  </div>
                                ) : null}

                                <p className="font-geist text-[13px] leading-[19px] font-normal text-[#5F5F69]">
                                  {call.topic}
                                </p>
                              </div>

                              {/* Actions (#1:1812) */}
                              <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCallId(call.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 font-geist text-[13px] font-medium text-[#353241] transition-colors hover:text-[#18171D] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                >
                                  <span>View details</span>
                                  <CaretRight size={12} weight="bold" aria-hidden="true" />
                                </button>

                                <div className="flex items-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenDecline(call)}
                                    className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white px-[14px] py-[8px] font-geist text-[13px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                  >
                                    Decline
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleAcceptCall(call)}
                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#18171D] px-[14px] py-[8px] font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                  >
                                    <Check size={14} weight="bold" aria-hidden="true" />
                                    <span>Accept</span>
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* Upcoming Calls (#1:1851) */}
                  <section aria-label="Upcoming calls" className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-geist text-[11px] font-semibold tracking-[0.055em] text-[#5F5F69] uppercase">
                        UPCOMING
                      </h2>
                      <span className="rounded-full bg-[#F5F6F9] px-[7px] py-[2px] font-geist text-[11px] font-semibold text-[#18171D]">
                        {upcomingCalls.length}
                      </span>
                    </div>

                    {upcomingCalls.length === 0 ? (
                      <div className="rounded-[14px] border border-[#E2E0E6] bg-[#FAFAF8] p-5 font-geist text-[13px] text-[#5F5F69]">
                        No upcoming calls scheduled yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E2E0E6] rounded-[14px] border border-[#E2E0E6] bg-white">
                        {upcomingCalls.map((call, index) => {
                          const isFeaturedCall = index === 0;
                          const isJoinWindowOpen =
                            isFeaturedCall && callsPreviewMode === 'ten_min_before';
                          const isCallStarted = isFeaturedCall && callsPreviewMode === 'started';

                          return (
                            <div
                              key={call.id}
                              className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:flex-nowrap sm:gap-4 sm:px-5 sm:py-4"
                            >
                              {/* Date Box (#1:1858 / #1:1876) */}
                              <div
                                className={`flex w-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] py-2 ${
                                  call.isToday ? 'bg-[#18171D]' : 'bg-[#F5F6F9]'
                                }`}
                              >
                                <span
                                  className={`font-geist text-[10px] leading-tight font-semibold tracking-[0.05em] uppercase ${
                                    call.isToday ? 'text-[#C8C7D0]' : 'text-[#8A8A96]'
                                  }`}
                                >
                                  {call.dateDayLabel ?? 'SOON'}
                                </span>
                                <span
                                  className={`font-geist text-[18px] leading-tight font-semibold ${
                                    call.isToday ? 'text-white' : 'text-[#18171D]'
                                  }`}
                                >
                                  {call.dateNumLabel ?? '—'}
                                </span>
                              </div>

                              {/* Who + Meta */}
                              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                {call.avatarUrl ? (
                                  <img
                                    src={call.avatarUrl}
                                    alt={call.fanName}
                                    className="h-6 w-6 shrink-0 rounded-full bg-[#E1D7FD] object-cover"
                                  />
                                ) : (
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E1D7FD] font-geist text-[11px] font-semibold text-[#353241]">
                                    {call.fanName.charAt(0)}
                                  </span>
                                )}

                                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                  <span className="truncate font-geist text-[14px] font-semibold text-[#18171D]">
                                    {call.fanName}
                                  </span>
                                  <div className="flex items-center gap-1.5 font-geist text-[13px] text-[#5F5F69]">
                                    {call.callType === 'voice' ? (
                                      <Phone
                                        size={13}
                                        weight="regular"
                                        className="shrink-0"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <VideoCamera
                                        size={13}
                                        weight="regular"
                                        className="shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="truncate">
                                      {call.timeRangeSummary ?? call.scheduledAt} ·{' '}
                                      {call.callType === 'voice' ? 'Voice' : 'Video'} ·{' '}
                                      {call.durationMinutes} min · ₹
                                      {call.amount.toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Right Actions (C1 / C48 / C50) */}
                              <div className="ml-auto flex shrink-0 items-center gap-2">
                                {isCallStarted ? (
                                  <>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFEBEB] px-2.5 py-1.5 font-geist text-[12px] font-medium text-[#BE2828]">
                                      <span
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D94848]"
                                        aria-hidden="true"
                                      />
                                      <span>Live</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => openCallSession(call.id, 'live')}
                                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#D94848] px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#BE2828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94848]"
                                    >
                                      {call.callType === 'voice' ? (
                                        <Phone size={13} weight="regular" aria-hidden="true" />
                                      ) : (
                                        <VideoCamera size={13} weight="regular" aria-hidden="true" />
                                      )}
                                      <span>Join now</span>
                                    </button>
                                  </>
                                ) : isJoinWindowOpen ? (
                                  <>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAFAF0] px-2.5 py-1.5 font-geist text-[12px] font-medium text-[#2E9260]">
                                      <Clock size={12} weight="regular" aria-hidden="true" />
                                      <span>Starts in 8 min</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => openCallSession(call.id, 'lobby')}
                                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#18171D] px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                    >
                                      {call.callType === 'voice' ? (
                                        <Phone size={13} weight="regular" aria-hidden="true" />
                                      ) : (
                                        <VideoCamera size={13} weight="regular" aria-hidden="true" />
                                      )}
                                      <span>Join</span>
                                    </button>
                                  </>
                                ) : call.startsInLabel ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F6F9] px-2.5 py-1.5 font-geist text-[12px] font-medium text-[#353241]">
                                    <Clock size={12} weight="regular" aria-hidden="true" />
                                    <span>Starts in {call.startsInLabel}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCallId(call.id)}
                                    className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 py-2 font-geist text-[13px] leading-none font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                                  >
                                    Details
                                  </button>
                                )}

                                <button
                                  type="button"
                                  data-upcoming-more-trigger="true"
                                  onClick={(event) => handleToggleMoreMenu(call, event)}
                                  aria-label={`More actions for ${call.fanName}`}
                                  aria-haspopup="menu"
                                  aria-expanded={moreMenuAnchor?.call.id === call.id}
                                  className={`inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[8px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] ${
                                    moreMenuAnchor?.call.id === call.id
                                      ? 'border-[#18171D] bg-[#F5F6F9] text-[#18171D]'
                                      : 'border-transparent text-[#353241] hover:border-[#E2E0E6] hover:bg-[#F5F6F9]'
                                  }`}
                                >
                                  <DotsThree size={18} weight="bold" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>

            {/* Right Column (#1:1908) */}
            <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[300px] xl:w-[340px]">
              {/* Next Call Card (#1:1909 / #1:3335 / #1:3617) */}
              <div className="flex flex-col gap-3.5 rounded-[14px] bg-[#18171D] p-5 text-white">
                {nextUpcomingCall ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#2E2D34] px-2.5 py-1 font-geist text-[11px] font-medium text-[#C8C7D0]">
                        {callsPreviewMode === 'started' ? 'Live now' : 'Next call'}
                      </span>
                      <span className="font-geist text-[12px] font-medium text-[#C8C7D0]">
                        {callsPreviewMode === 'started'
                          ? 'Started 2 min ago'
                          : callsPreviewMode === 'ten_min_before'
                            ? 'in 8 min'
                            : nextUpcomingCall.startsInLabel
                              ? `in ${nextUpcomingCall.startsInLabel}`
                              : nextUpcomingCall.dateDayLabel ?? 'Confirmed'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {nextUpcomingCall.avatarUrl ? (
                        <img
                          src={nextUpcomingCall.avatarUrl}
                          alt={nextUpcomingCall.fanName}
                          className="h-10 w-10 shrink-0 rounded-full bg-[#2E2D34] object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E2D34] font-geist text-[15px] font-semibold text-white">
                          {nextUpcomingCall.fanName.charAt(0)}
                        </span>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-geist text-[15px] font-semibold text-white">
                          {nextUpcomingCall.fanName}
                        </span>
                        <span className="truncate font-geist text-[12px] font-normal text-[#C8C7D0]">
                          {nextUpcomingCall.scheduledAt}
                        </span>
                      </div>
                    </div>

                    {callsPreviewMode === 'started' ? (
                      <button
                        type="button"
                        onClick={() => openCallSession(nextUpcomingCall.id, 'live')}
                        className="flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#D94848] px-3.5 py-2.5 font-geist text-[13px] font-semibold text-white transition-colors hover:bg-[#BE2828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        Join now
                      </button>
                    ) : callsPreviewMode === 'ten_min_before' ? (
                      <button
                        type="button"
                        onClick={() => openCallSession(nextUpcomingCall.id, 'lobby')}
                        className="flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-white px-3.5 py-2.5 font-geist text-[13px] font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        Join call
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedCallId(nextUpcomingCall.id)}
                        className="flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#2E2D34] px-3.5 py-2.5 font-geist text-[13px] font-semibold text-[#C8C7D0] transition-colors hover:bg-[#3A3942] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {nextUpcomingCall.opensAtLabel ?? 'Opens 10 min before'}
                      </button>
                    )}

                    <p className="font-geist text-[11px] font-normal text-[#8A8A96]">
                      {callsPreviewMode === 'started'
                        ? `${getFirstName(nextUpcomingCall.fanName)} is waiting for you.`
                        : callsPreviewMode === 'ten_min_before'
                          ? `Check your camera and mic in the lobby before ${getFirstName(nextUpcomingCall.fanName)} joins.`
                          : 'You can join 10 minutes before the call.'}
                    </p>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 py-1">
                    <span className="inline-flex w-fit items-center rounded-full bg-[#2E2D34] px-2.5 py-1 font-geist text-[11px] font-medium text-[#C8C7D0]">
                      Next call
                    </span>
                    <p className="font-geist text-[15px] font-semibold text-white">
                      No upcoming calls scheduled
                    </p>
                    <p className="font-geist text-[12px] leading-[18px] text-[#8A8A96]">
                      Accept a pending request or update your booking availability.
                    </p>
                  </div>
                )}
              </div>

              {/* AI Banner (#1:1924) */}
              <div className="flex flex-col gap-2 rounded-[12px] border border-[#E2E0E6] bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <Sparkle
                    size={16}
                    weight="regular"
                    className="shrink-0 text-[#18171D]"
                    aria-hidden="true"
                  />
                  <p className="flex-1 font-geist text-[13px] leading-[1.4] font-medium text-[#18171D]">
                    Your AI agent spoke with 2 brands — Zomato and Lenskart
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowBrandAiNotice((prev) => !prev)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 font-geist text-[13px] font-semibold text-[#18171D] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
                  >
                    <span>View all</span>
                    <CaretRight size={12} weight="bold" aria-hidden="true" />
                  </button>
                </div>

                {showBrandAiNotice ? (
                  <p className="border-t border-[#F0EEEB] pt-2 font-geist text-[12px] leading-[17px] text-[#5F5F69]">
                    Brand AI screener summaries live in the Brands &amp; Work tab (Zomato · ₹75,000
                    budget, Lenskart · Reel campaign inquiry).
                  </p>
                ) : null}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* C23 — Slide-over Request Details Panel (#1:1930) */}
      <CallRequestDetailsDrawer
        call={selectedCall}
        onClose={() => setSelectedCallId(null)}
        onAccept={handleAcceptCall}
        onDecline={handleOpenDecline}
        onCancelUpcoming={handleCancelUpcomingCall}
      />

      {/* C36 — Decline Fan Request Confirmation Modal (#1:2526) */}
      {declineTarget ? (
        <DeclineCallModal
          key={declineTarget.id}
          call={declineTarget}
          onCancel={() => setDeclineTarget(null)}
          onConfirmDecline={handleConfirmDecline}
        />
      ) : null}

      {/* C49 — Upcoming Call More Menu (#1:2826) */}
      <UpcomingMoreMenu
        anchor={moreMenuAnchor}
        onClose={() => setMoreMenuAnchor(null)}
        onViewDetails={(call) => setSelectedCallId(call.id)}
        onCancelCall={handleCancelUpcomingCall}
        onCancelAllUpcoming={handleCancelAllUpcoming}
      />

      {/* C32 — Refunded / Action Toast (#1:2522) */}
      {actionToast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-[12px] bg-[#1A9E58] px-4 py-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
        >
          <Check size={16} weight="bold" className="shrink-0" aria-hidden="true" />
          <span className="font-geist text-[13px] font-medium">{actionToast.message}</span>
          {actionToast.undoSnapshot ? (
            <button
              type="button"
              onClick={handleUndoToast}
              className="cursor-pointer font-geist text-[13px] font-bold underline underline-offset-2 transition-opacity hover:opacity-90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Undo
            </button>
          ) : null}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-0.5 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={13} weight="bold" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
