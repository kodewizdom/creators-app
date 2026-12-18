import { useEffect, useRef } from 'react';
import { Eye, Prohibit, XCircle } from '@phosphor-icons/react';
import type { CallRequest } from '../../context/AppContext';
import { UPCOMING_MENU_WIDTH } from './upcomingMenuPosition';

export interface UpcomingMenuAnchor {
  call: CallRequest;
  top: number;
  left: number;
}

interface UpcomingMoreMenuProps {
  anchor: UpcomingMenuAnchor | null;
  onClose: () => void;
  onViewDetails: (call: CallRequest) => void;
  onCancelCall: (call: CallRequest) => void;
  onCancelAllUpcoming: () => void;
}

export function UpcomingMoreMenu({
  anchor,
  onClose,
  onViewDetails,
  onCancelCall,
  onCancelAllUpcoming,
}: UpcomingMoreMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!anchor) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (menuRef.current?.contains(target)) return;
      if (target.closest('[data-upcoming-more-trigger="true"]')) return;
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleViewportChange = () => {
      onClose();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [anchor, onClose]);

  if (!anchor) return null;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Actions for ${anchor.call.fanName}`}
      style={{
        top: `${anchor.top}px`,
        left: `${anchor.left}px`,
        width: `${UPCOMING_MENU_WIDTH}px`,
      }}
      className="fixed z-50 flex flex-col gap-[2px] rounded-[12px] border border-[#E2E0E6] bg-white p-[6px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          const target = anchor.call;
          onClose();
          onViewDetails(target);
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-[9px] text-left font-geist text-[13px] font-medium text-[#18171D] transition-colors hover:bg-[#F5F6F9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#18171D]"
      >
        <Eye size={15} weight="regular" className="shrink-0 text-[#5F5F69]" aria-hidden="true" />
        <span>View details</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          const target = anchor.call;
          onClose();
          onCancelCall(target);
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-[9px] text-left font-geist text-[13px] font-medium text-[#353241] transition-colors hover:bg-[#FFF5F5] hover:text-[#9C2226] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#18171D]"
      >
        <XCircle size={15} weight="regular" className="shrink-0" aria-hidden="true" />
        <span>Cancel this call</span>
      </button>

      <div className="my-0.5 h-px bg-[#F0EEEB]" aria-hidden="true" />

      {/* #1:3062 Cancel all upcoming calls */}
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          onCancelAllUpcoming();
        }}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#E5484D] px-2.5 py-[9px] text-center font-geist text-[13px] font-medium text-white transition-colors hover:bg-[#D13B40] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E5484D]"
      >
        <Prohibit size={14} weight="regular" className="shrink-0" aria-hidden="true" />
        <span>Cancel all upcoming calls</span>
      </button>
    </div>
  );
}
