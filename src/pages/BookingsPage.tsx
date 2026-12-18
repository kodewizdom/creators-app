import {
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Phone,
  Sparkle,
  VideoCamera,
  X,
} from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ROUTES, useApp } from '../context/AppContext';

export function BookingsPage() {
  const navigate = useNavigate();
  const { bookingsState, updateBookingStatus } = useApp();

  const isIntro = !bookingsState.bookingsSetupComplete;
  const pendingCalls = bookingsState.bookings.filter((b) => b.status === 'pending');
  const upcomingCalls = bookingsState.bookings.filter((b) => b.status === 'upcoming');
  const stepsCompleted = bookingsState.bookingsSetupComplete ? 1 : 0;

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
            className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 py-2 font-geist text-[12.5px] font-semibold text-[#18171D] transition-colors hover:bg-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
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
        /* Calls View (C1) */
        <div className="flex flex-col gap-5">
          {/* Stats Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[#E2E0E6] bg-white p-4">
              <p className="font-geist text-[12px] text-[#6C6C77]">Pending requests</p>
              <p className="mt-1 font-geist text-[22px] font-semibold text-[#18171D]">
                {pendingCalls.length}
              </p>
            </div>
            <div className="rounded-[12px] border border-[#E2E0E6] bg-white p-4">
              <p className="font-geist text-[12px] text-[#6C6C77]">Upcoming calls</p>
              <p className="mt-1 font-geist text-[22px] font-semibold text-[#18171D]">
                {upcomingCalls.length}
              </p>
            </div>
            <div className="rounded-[12px] border border-[#E2E0E6] bg-white p-4">
              <p className="font-geist text-[12px] text-[#6C6C77]">Session rate</p>
              <p className="mt-1 font-geist text-[22px] font-semibold text-[#18171D]">
                ₹{bookingsState.pricePerSession.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Needs Response */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="font-geist text-[11px] font-semibold tracking-[0.08em] text-[#5F5F69] uppercase">
                  NEEDS YOUR RESPONSE
                </h2>
                <span className="rounded-full bg-[#F5F6F9] px-2 py-0.5 font-geist text-[11px] font-semibold text-[#353241]">
                  {pendingCalls.length}
                </span>
              </div>

              {pendingCalls.length === 0 ? (
                <div className="rounded-[14px] border border-[#E2E0E6] bg-[#FAFAF8] p-5 text-[13px] text-[#5F5F69]">
                  No pending requests right now.
                </div>
              ) : (
                pendingCalls.map((call) => (
                  <article
                    key={call.id}
                    className="flex flex-col gap-3 rounded-[14px] border border-[#E2E0E6] bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFE8CC] font-geist text-[12px] font-semibold text-[#353241]">
                          {call.fanName.charAt(0)}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-geist text-[14px] font-semibold text-[#18171D]">
                              {call.fanName}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F6F9] px-2 py-0.5 text-[11px] text-[#353241]">
                              <VideoCamera size={11} aria-hidden="true" />
                              Video
                            </span>
                          </div>
                          <p className="text-[12px] text-[#6C6C77]">{call.fanHandle}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-geist text-[14px] font-semibold text-[#18171D]">
                          ₹{call.amount.toLocaleString('en-IN')}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-[#5F5F69]">
                          <Clock size={11} aria-hidden="true" />
                          {call.durationMinutes} min
                        </p>
                      </div>
                    </div>

                    <p className="text-[13px] text-[#5F5F69]">{call.topic}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EEEB] pt-3">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5F5F69]">
                        <Calendar size={13} aria-hidden="true" />
                        {call.scheduledAt}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(call.id, 'declined')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#E2E0E6] bg-white px-3 py-1.5 font-geist text-[12.5px] font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9]"
                        >
                          <X size={13} aria-hidden="true" />
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(call.id, 'upcoming')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-[#18171D] px-3 py-1.5 font-geist text-[12.5px] font-semibold text-white transition-colors hover:bg-[#2a2832]"
                        >
                          <Check size={13} aria-hidden="true" />
                          Accept
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </section>

            {/* Upcoming Calls */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="font-geist text-[11px] font-semibold tracking-[0.08em] text-[#5F5F69] uppercase">
                  UPCOMING
                </h2>
                <span className="rounded-full bg-[#F5F6F9] px-2 py-0.5 font-geist text-[11px] font-semibold text-[#353241]">
                  {upcomingCalls.length}
                </span>
              </div>

              {upcomingCalls.length === 0 ? (
                <div className="rounded-[14px] border border-[#E2E0E6] bg-[#FAFAF8] p-5 text-[13px] text-[#5F5F69]">
                  No upcoming calls yet.
                </div>
              ) : (
                <div className="overflow-hidden rounded-[14px] border border-[#E2E0E6] bg-white divide-y divide-[#F0EEEB]">
                  {upcomingCalls.map((call) => (
                    <div key={call.id} className="flex items-center justify-between gap-3 p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#18171D] font-geist text-[12px] font-semibold text-white">
                          <Phone size={15} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-geist text-[13.5px] font-semibold text-[#18171D]">
                            {call.fanName}
                          </p>
                          <p className="text-[12px] text-[#5F5F69]">
                            {call.scheduledAt} · {call.durationMinutes} min
                          </p>
                        </div>
                      </div>
                      <span className="font-geist text-[13.5px] font-semibold text-[#18171D]">
                        ₹{call.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
