import { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  CaretDown,
  CaretUp,
  SignIn,
  SlidersHorizontal,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ROUTES,
  useApp,
  type CallNotificationMode,
  type CallsPreviewMode,
} from '../../context/AppContext';

export function DemoControls() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    bookingsState,
    callsPreviewMode,
    callNotificationMode,
    setBookingsSetupComplete,
    setCallsPreviewMode,
    setCallNotificationMode,
    setHasUnsavedChanges,
    resetDemoData,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const clearStaleDirtyState = () => {
    if (bookingsState.isDirty) {
      setHasUnsavedChanges(false);
    }
  };

  const selectCallsState = (mode: CallsPreviewMode) => {
    clearStaleDirtyState();
    if (!bookingsState.bookingsSetupComplete) {
      setBookingsSetupComplete(true);
    }
    setCallsPreviewMode(mode);
    if (location.pathname !== ROUTES.bookings) {
      navigate(ROUTES.bookings);
    }
  };

  const selectNotification = (mode: CallNotificationMode) => {
    setCallNotificationMode(mode);
  };

  const handleShowIntro = () => {
    clearStaleDirtyState();
    setBookingsSetupComplete(false);
    setIsOpen(false);
    navigate(ROUTES.bookings);
  };

  const handleGoSignIn = () => {
    clearStaleDirtyState();
    setIsOpen(false);
    navigate(ROUTES.auth);
  };

  const handleResetDemo = () => {
    resetDemoData();
    setIsOpen(false);
    navigate(ROUTES.bookings);
  };

  return (
    <div ref={containerRef} className="fixed bottom-3 left-3 z-40 sm:left-4">
      {isOpen ? (
        <div
          role="dialog"
          aria-label="Demo controls"
          className="mb-2 flex max-h-[calc(100vh-5rem)] w-[308px] max-w-[calc(100vw-1.5rem)] flex-col gap-3.5 overflow-y-auto rounded-[14px] border border-[#E2E0E6] bg-white p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#F0EEEB] pb-2">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal size={14} className="text-[#18171D]" aria-hidden="true" />
              <span className="font-geist text-[12.5px] font-semibold text-[#18171D]">
                Demo Controls
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Collapse demo controls"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#5F5F69] hover:bg-[#F5F6F9] hover:text-[#18171D]"
            >
              <X size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>

          {/* Group 1: Calls State */}
          <div className="flex flex-col gap-1.5">
            <span className="font-geist text-[10.5px] font-semibold tracking-[0.06em] text-[#6C6C77] uppercase">
              Calls State
            </span>
            <div className="flex flex-col gap-1">
              {(
                [
                  { id: 'default', label: 'Default (C1)' },
                  { id: 'ten_min_before', label: '10 min before (C48)' },
                  { id: 'started', label: 'Call started (C50)' },
                ] as const
              ).map((option) => {
                const isActive =
                  bookingsState.bookingsSetupComplete &&
                  location.pathname === ROUTES.bookings &&
                  callsPreviewMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => selectCallsState(option.id)}
                    className={`w-full cursor-pointer rounded-[8px] px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#18171D] text-white'
                        : 'bg-[#F5F6F9] text-[#353241] hover:bg-[#ECEAE7]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 2: Notifications */}
          <div className="flex flex-col gap-1.5">
            <span className="font-geist text-[10.5px] font-semibold tracking-[0.06em] text-[#6C6C77] uppercase">
              Notifications
            </span>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => selectNotification('ten_min_before')}
                className={`w-full cursor-pointer rounded-[8px] px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium transition-colors ${
                  callNotificationMode === 'ten_min_before'
                    ? 'bg-[#18171D] text-white'
                    : 'bg-[#F5F6F9] text-[#353241] hover:bg-[#ECEAE7]'
                }`}
              >
                Show 10-min banner (C51)
              </button>
              <button
                type="button"
                onClick={() => selectNotification('started')}
                className={`w-full cursor-pointer rounded-[8px] px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium transition-colors ${
                  callNotificationMode === 'started'
                    ? 'bg-[#D94848] text-white'
                    : 'bg-[#F5F6F9] text-[#353241] hover:bg-[#ECEAE7]'
                }`}
              >
                Show Call Started banner (C51b)
              </button>
              <button
                type="button"
                onClick={() => selectNotification(null)}
                className="w-full cursor-pointer rounded-[8px] border border-[#E2E0E6] bg-white px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium text-[#5F5F69] transition-colors hover:bg-[#FAFAF8] hover:text-[#18171D]"
              >
                Clear banner
              </button>
            </div>
          </div>

          {/* Group 3: Flow shortcuts */}
          <div className="flex flex-col gap-1.5">
            <span className="font-geist text-[10.5px] font-semibold tracking-[0.06em] text-[#6C6C77] uppercase">
              Flow Shortcuts
            </span>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={handleShowIntro}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium transition-colors ${
                  !bookingsState.bookingsSetupComplete && location.pathname === ROUTES.bookings
                    ? 'bg-[#18171D] text-white'
                    : 'bg-[#F5F6F9] text-[#353241] hover:bg-[#ECEAE7]'
                }`}
              >
                <Sparkle size={13} aria-hidden="true" />
                <span>Show First-Time Intro (C0)</span>
              </button>

              <button
                type="button"
                onClick={handleGoSignIn}
                className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] bg-[#F5F6F9] px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium text-[#353241] transition-colors hover:bg-[#ECEAE7]"
              >
                <SignIn size={13} aria-hidden="true" />
                <span>Go to Sign In (/auth)</span>
              </button>

              <button
                type="button"
                onClick={handleResetDemo}
                className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] border border-[#E2E0E6] bg-white px-2.5 py-1.5 text-left font-geist text-[12.5px] font-medium text-[#9C2226] transition-colors hover:bg-[#FFF5F5]"
              >
                <ArrowCounterClockwise size={13} aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Collapsed Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Toggle demo controls"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E0E6] bg-white/95 px-3 py-1.5 font-geist text-[11.5px] font-medium text-[#5F5F69] shadow-[0_2px_8px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-colors hover:border-[#C9C6D0] hover:text-[#18171D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
      >
        <SlidersHorizontal size={13} weight="regular" aria-hidden="true" />
        <span>Demo Controls</span>
        {isOpen ? (
          <CaretDown size={11} weight="bold" aria-hidden="true" />
        ) : (
          <CaretUp size={11} weight="bold" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
