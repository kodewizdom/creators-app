import { ArrowLeft, Calendar, Check, Clock } from '@phosphor-icons/react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ROUTES, useApp } from '../context/AppContext';

export function AvailabilityPage() {
  const navigate = useNavigate();
  const {
    bookingsState,
    setAvailability,
    setPricePerSession,
    setBookingsSetupComplete,
  } = useApp();

  const toggleDay = (dayName: string) => {
    const next = bookingsState.availability.map((item) => {
      if (item.day !== dayName) return item;
      const enabled = !item.enabled;
      return {
        ...item,
        enabled,
        slots:
          enabled && item.slots.length === 0
            ? [{ id: `${dayName.toLowerCase()}-1`, start: '10:00', end: '13:00' }]
            : item.slots,
      };
    });
    setAvailability(next);
  };

  const handleSave = () => {
    setBookingsSetupComplete(true);
    navigate(ROUTES.bookings);
  };

  return (
    <DashboardLayout
      title="Availability & pricing"
      subtitle="Set when people can book you and what each 1:1 call costs."
      activeNav="bookings"
      headerRight={
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#18171D] px-4 py-2 font-geist text-[12.5px] font-semibold text-white transition-colors hover:bg-[#2a2832] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
        >
          <Check size={14} weight="bold" aria-hidden="true" />
          <span>Save availability</span>
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        <Link
          to={ROUTES.bookings}
          className="inline-flex w-fit items-center gap-1.5 font-geist text-[13px] font-medium text-[#5F5F69] transition-colors hover:text-[#18171D]"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Bookings</span>
        </Link>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
          {/* Weekly Hours Card */}
          <section className="overflow-hidden rounded-[16px] border border-[#E2E0E6] bg-white">
            <div className="border-b border-[#E2E0E6] px-5 py-4">
              <h2 className="font-geist text-[16px] font-semibold text-[#18171D]">Weekly hours</h2>
              <p className="mt-0.5 font-geist text-[12.5px] text-[#5F5F69]">
                Toggle the days you&apos;re open for 1:1 calls.
              </p>
            </div>

            <div className="divide-y divide-[#F0EEEB]">
              {bookingsState.availability.map((dayItem) => (
                <div
                  key={dayItem.day}
                  className="flex items-center justify-between gap-4 px-5 py-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleDay(dayItem.day)}
                    aria-pressed={dayItem.enabled}
                    className="flex cursor-pointer items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-[5px] border transition-colors ${
                        dayItem.enabled
                          ? 'border-[#18171D] bg-[#18171D] text-white'
                          : 'border-[#E2E0E6] bg-white text-transparent'
                      }`}
                    >
                      <Check size={12} weight="bold" aria-hidden="true" />
                    </span>
                    <span className="font-geist text-[14px] font-medium text-[#18171D]">
                      {dayItem.day}
                    </span>
                  </button>

                  {dayItem.enabled && dayItem.slots[0] ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E0E6] bg-[#FAFAF8] px-3 py-1 font-geist text-[12.5px] text-[#353241]">
                      <Clock size={13} aria-hidden="true" />
                      {dayItem.slots[0].start} – {dayItem.slots[0].end}
                    </span>
                  ) : (
                    <span className="font-geist text-[12.5px] text-[#6C6C77]">Unavailable</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Session Pricing Card */}
          <section className="flex flex-col justify-between gap-5 rounded-[16px] border border-[#E2E0E6] bg-white p-5">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="font-geist text-[16px] font-semibold text-[#18171D]">
                  Call pricing
                </h2>
                <p className="mt-0.5 font-geist text-[12.5px] text-[#5F5F69]">
                  Price per {bookingsState.sessionDurationMinutes}-minute 1:1 session.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="session-price-input"
                  className="font-geist text-[12.5px] font-medium text-[#353241]"
                >
                  Amount (INR)
                </label>
                <div className="flex items-center rounded-[10px] border border-[#E2E0E6] bg-white px-3.5 py-2.5">
                  <span className="mr-1.5 font-geist text-[15px] font-medium text-[#5F5F69]">
                    ₹
                  </span>
                  <input
                    id="session-price-input"
                    type="number"
                    min={0}
                    step={100}
                    value={bookingsState.pricePerSession}
                    onChange={(e) => setPricePerSession(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full font-geist text-[15px] font-semibold text-[#18171D] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#18171D] px-4 py-2.5 font-geist text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2a2832]"
            >
              <Calendar size={15} aria-hidden="true" />
              <span>Save availability &amp; Pricing</span>
            </button>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
