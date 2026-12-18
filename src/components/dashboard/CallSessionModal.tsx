import { useEffect, useState } from 'react';
import {
  Microphone,
  MicrophoneSlash,
  PhoneDisconnect,
  VideoCamera,
  VideoCameraSlash,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || trimmed;
}

export function CallSessionModal() {
  const { activeCallSession, bookingsState, openCallSession, closeCallSession } = useApp();
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  useEffect(() => {
    if (!activeCallSession) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCallSession();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeCallSession, closeCallSession]);

  if (!activeCallSession) return null;

  const call =
    bookingsState.bookings.find((item) => item.id === activeCallSession.callId) ??
    bookingsState.bookings.find((item) => item.id === 'call-kabir') ??
    bookingsState.bookings[0];

  const fanName = call?.fanName ?? 'Kabir Singh';
  const firstName = getFirstName(fanName);
  const isLive = activeCallSession.mode === 'live';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171D]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-session-modal-title"
    >
      <button
        type="button"
        aria-label="Close call session modal"
        onClick={closeCallSession}
        className="fixed inset-0 cursor-default"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[440px] flex-col gap-5 overflow-y-auto rounded-[18px] border border-[#2E2D34] bg-[#18171D] p-6 text-white shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3A1E22] px-2.5 py-1 font-geist text-[11px] font-semibold text-[#FF8A8A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D94848]" aria-hidden="true" />
                LIVE CALL
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-[#2E2D34] px-2.5 py-1 font-geist text-[11px] font-semibold text-[#C8C7D0]">
                CALL LOBBY · PRE-JOIN CHECK
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeCallSession}
            aria-label="Close modal"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#A09FA8] transition-colors hover:bg-[#2E2D34] hover:text-white"
          >
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Video Preview Surface */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-[14px] border border-[#2E2D34] bg-[#222128] px-6 py-8 text-center">
          {call?.avatarUrl ? (
            <img
              src={call.avatarUrl}
              alt={fanName}
              className="h-16 w-16 rounded-full border-2 border-[#3C3A45] object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2E2D34] font-geist text-[22px] font-semibold text-white">
              {firstName.charAt(0)}
            </span>
          )}

          <div>
            <h2
              id="call-session-modal-title"
              className="font-geist text-[18px] font-semibold text-white"
            >
              {isLive ? `Connected with ${fanName}` : `1:1 ${call?.callType === 'voice' ? 'Voice' : 'Video'} Call with ${fanName}`}
            </h2>
            <p className="mt-1 font-geist text-[13px] text-[#B8B6C2]">
              {isLive
                ? `${call?.durationMinutes ?? 30} min session · ${micMuted ? 'Mic muted' : 'Mic live'}${cameraOff ? ' · Camera off' : ''}`
                : `Check your camera and mic before ${firstName} joins (${call?.scheduledAt ?? 'Today · 4:00 PM'}).`}
            </p>
          </div>

          <div className="mt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMicMuted((prev) => !prev)}
              aria-pressed={micMuted}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 py-2 font-geist text-[12.5px] font-medium transition-colors ${
                micMuted
                  ? 'border-[#D94848]/50 bg-[#3A1E22] text-[#FF9B9B]'
                  : 'border-[#3A3942] bg-[#2E2D34] text-white hover:bg-[#3A3942]'
              }`}
            >
              {micMuted ? (
                <MicrophoneSlash size={15} aria-hidden="true" />
              ) : (
                <Microphone size={15} aria-hidden="true" />
              )}
              <span>{micMuted ? 'Mic off' : 'Mic on'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCameraOff((prev) => !prev)}
              aria-pressed={cameraOff}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 py-2 font-geist text-[12.5px] font-medium transition-colors ${
                cameraOff
                  ? 'border-[#D94848]/50 bg-[#3A1E22] text-[#FF9B9B]'
                  : 'border-[#3A3942] bg-[#2E2D34] text-white hover:bg-[#3A3942]'
              }`}
            >
              {cameraOff ? (
                <VideoCameraSlash size={15} aria-hidden="true" />
              ) : (
                <VideoCamera size={15} aria-hidden="true" />
              )}
              <span>{cameraOff ? 'Camera off' : 'Camera on'}</span>
            </button>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeCallSession}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#3A3942] bg-[#2E2D34] px-4 py-2.5 font-geist text-[13px] font-semibold text-white transition-colors hover:bg-[#3A3942]"
          >
            {isLive ? <PhoneDisconnect size={15} aria-hidden="true" /> : null}
            <span>{isLive ? 'Leave call' : 'Close'}</span>
          </button>

          {!isLive ? (
            <button
              type="button"
              onClick={() => openCallSession(activeCallSession.callId, 'live')}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white px-4 py-2.5 font-geist text-[13px] font-semibold text-[#18171D] transition-colors hover:bg-[#F5F6F9]"
            >
              <VideoCamera size={14} weight="regular" aria-hidden="true" />
              <span>Join call now</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
