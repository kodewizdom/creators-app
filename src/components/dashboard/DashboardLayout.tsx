import { useState, type ReactNode } from 'react';
import {
  BookOpen,
  Calendar,
  CaretDown,
  CaretUpDown,
  ChartBar,
  ChatCircleDots,
  Handshake,
  House,
  Images,
  Lightning,
  List,
  SignOut,
  Wallet,
  X,
} from '@phosphor-icons/react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES, useApp } from '../../context/AppContext';
import { CallNotificationBanner } from './CallNotificationBanner';
import { CallSessionModal } from './CallSessionModal';
import { DemoControls } from './DemoControls';

interface DashboardLayoutProps {
  title?: string;
  subtitle?: string;
  activeNav?: 'bookings' | 'home' | 'messages' | 'analytics' | 'brands' | 'dm' | 'posts' | 'wallet' | 'learn';
  headerRight?: ReactNode;
  onBeforeLeave?: (proceed: () => void) => boolean;
  children: ReactNode;
}

interface SidebarItem {
  id: NonNullable<DashboardLayoutProps['activeNav']>;
  label: string;
  icon: typeof House;
  badge?: string;
  to?: string;
}

const SIDEBAR_GROUPS: Array<{
  title: string;
  items: SidebarItem[];
}> = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'home', label: 'Home', icon: House },
      { id: 'bookings', label: 'Bookings', icon: Calendar, to: ROUTES.bookings },
      { id: 'messages', label: 'Messages', icon: ChatCircleDots },
      { id: 'analytics', label: 'Analytics', icon: ChartBar },
    ],
  },
  {
    title: 'MAIN',
    items: [
      { id: 'brands', label: 'Brands & Work', icon: Handshake, badge: '3' },
      { id: 'dm', label: 'DM Automation', icon: Lightning },
      { id: 'posts', label: 'Scheduling Posts', icon: Images },
    ],
  },
  {
    title: 'MORE',
    items: [
      { id: 'wallet', label: 'Wallet & Earnings', icon: Wallet },
      { id: 'learn', label: 'Learn & Earn', icon: BookOpen },
    ],
  },
];

function getInitials(firstName: string, lastName: string, fallback = 'AK'): string {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  const combined = `${first}${last}`;
  return combined || fallback;
}

export function DashboardLayout({
  title = 'Bookings',
  subtitle = 'Get booked for 1:1 calls by fans and brands.',
  activeNav = 'bookings',
  headerRight,
  onBeforeLeave,
  children,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const { auth, signOut } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navNotice, setNavNotice] = useState<string | null>(null);

  const firstName = auth.creator.firstName.trim();
  const lastName = auth.creator.lastName.trim();
  const fullName = `${firstName} ${lastName}`.trim() || 'Aanya Kapoor';
  const username = auth.creator.username.trim() || 'aanya';
  const initials = getInitials(firstName, lastName, 'AK');
  const avatarUrl = auth.creator.avatarUrl;

  const runWithLeaveGuard = (proceed: () => void) => {
    if (onBeforeLeave && !onBeforeLeave(proceed)) {
      return;
    }
    proceed();
  };

  const handleSignOut = () => {
    setMobileMenuOpen(false);
    runWithLeaveGuard(() => {
      signOut();
      navigate(ROUTES.auth);
    });
  };

  const handleSidebarItemClick = (item: SidebarItem) => {
    setMobileMenuOpen(false);
    if (item.to) {
      const targetRoute = item.to;
      runWithLeaveGuard(() => {
        setNavNotice(null);
        navigate(targetRoute);
      });
      return;
    }
    setNavNotice(`${item.label} stays outside the Bookings module demo.`);
  };

  const renderAvatar = () => {
    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          alt={fullName}
          className="h-[32px] w-[32px] shrink-0 rounded-full object-cover"
        />
      );
    }
    return (
      <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#2B2B2B] font-geist text-[11.5px] font-semibold tracking-wide text-white">
        {initials}
      </span>
    );
  };

  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col">
      {/* Pinned Top Brand Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 pb-4 short:pb-3">
        <Link
          to={ROUTES.bookings}
          onClick={(e) => {
            if (onBeforeLeave) {
              e.preventDefault();
              setMobileMenuOpen(false);
              runWithLeaveGuard(() => navigate(ROUTES.bookings));
            }
          }}
          className="inline-flex items-center gap-2 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D]"
        >
          <img
            src="/images/dashboard-brand-square.png"
            alt=""
            width={24}
            height={24}
            className="h-[24px] w-[24px] shrink-0 rounded-[6px] object-cover"
            aria-hidden="true"
          />
          <span className="font-geist text-[15px] font-semibold leading-none text-[#353241]">
            Creators.app
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5F5F69] hover:bg-white lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable Middle Website Pill + Nav List */}
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3.5 overflow-x-hidden overflow-y-auto short:gap-2.5">
        {/* Your Website Card */}
        <div className="flex shrink-0 flex-col gap-1.5 short:gap-1">
          <span className="font-geist text-[11px] leading-[14px] font-normal tracking-[0.04em] text-[#6C6C77] uppercase">
            YOUR WEBSITE
          </span>
          <Link
            to={ROUTES.onboardingWebsite}
            onClick={(e) => {
              setMobileMenuOpen(false);
              if (onBeforeLeave) {
                e.preventDefault();
                runWithLeaveGuard(() => navigate(ROUTES.onboardingWebsite));
              }
            }}
            className="flex items-center gap-2.5 rounded-[12px] border border-[#E2E0E6] bg-white px-3 py-2.5 transition-colors hover:border-[#C9C6D0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] short:py-2"
          >
            {renderAvatar()}
            <span className="min-w-0 flex-1 truncate font-geist text-[13px] font-medium text-[#353241]">
              creators.app/{username}
            </span>
            <CaretDown size={15} className="shrink-0 text-[#5F5F69]" aria-hidden="true" />
          </Link>
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Creator dashboard navigation"
          className="flex flex-col gap-3.5 short:gap-2"
        >
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-0.5">
              <span className="px-2.5 pt-0.5 pb-1 font-geist text-[11px] leading-[14px] font-normal tracking-[0.04em] text-[#6C6C77] uppercase short:pb-0.5 short:text-[10.5px]">
                {group.title}
              </span>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSidebarItemClick(item)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-[7px] text-left font-geist text-[13.5px] leading-[20px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#18171D] short:py-[5px] short:text-[13px] short:leading-[18px] ${
                      isActive
                        ? 'border border-[#E2E0E6] bg-white font-medium text-[#18171D] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                        : 'border border-transparent font-normal text-[#353241] hover:bg-white/70'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        size={16}
                        weight={isActive ? 'fill' : 'regular'}
                        className="shrink-0 text-[#353241]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#E5484D] font-geist text-[11px] font-semibold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Pinned Bottom Creator Profile Block + Working Sign Out */}
      <div className="mt-auto flex shrink-0 flex-col pt-3 pb-10 short:pt-2 lg:pb-10">
        <div className="rounded-[12px] border border-[#E2E0E6] bg-white p-2.5 short:p-2">
          <div className="flex items-center gap-2.5">
            {renderAvatar()}
            <div className="min-w-0 flex-1">
              <p className="truncate font-geist text-[13px] leading-[18px] font-semibold text-[#353241]">
                {fullName}
              </p>
              <p className="truncate font-geist text-[11.5px] leading-[15px] font-normal text-[#6C6C77]">
                @{username}
              </p>
            </div>
            <CaretUpDown size={15} className="shrink-0 text-[#6C6C77]" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-[#E2E0E6] bg-[#FAFAF8] px-2.5 py-1.5 font-geist text-[12px] font-medium text-[#353241] transition-colors hover:bg-[#F1F0EC] hover:text-[#18171D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] short:mt-2 short:py-1"
          >
            <SignOut size={14} weight="regular" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-[#18171D]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden h-full w-[250px] shrink-0 flex-col border-r border-[#F0EEEB] bg-[#F5F6F9] px-4 py-5 lg:flex xl:w-[266px] xl:px-5 xl:py-6 short:py-4">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/30"
          />
          <aside className="relative z-10 flex h-full w-[266px] max-w-[82vw] shrink-0 flex-col border-r border-[#F0EEEB] bg-[#F5F6F9] px-4 py-5 shadow-xl short:py-4">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area (Independent Scroll Container) */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        {/* Mobile Top Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#F0EEEB] bg-[#F5F6F9] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E0E6] bg-white text-[#18171D]"
            >
              <List size={18} />
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/images/dashboard-brand-square.png"
                alt=""
                width={20}
                height={20}
                className="h-[20px] w-[20px] rounded-[5px] object-cover"
                aria-hidden="true"
              />
              <span className="font-geist text-[14px] font-semibold text-[#353241]">
                Creators.app
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#E2E0E6] bg-white px-2.5 py-1.5 font-geist text-[12px] font-medium text-[#353241]"
          >
            <SignOut size={13} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <main className="mx-auto flex w-full max-w-[1174px] flex-1 flex-col gap-4 px-5 pt-5 pb-14 sm:px-8 lg:gap-5 lg:px-10 lg:py-7 lg:pb-7">
          {navNotice ? (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-[10px] border border-[#E2E0E6] bg-[#FAFAF8] px-3.5 py-2 font-geist text-[12.5px] text-[#5F5F69]"
            >
              <span>{navNotice}</span>
              <button
                type="button"
                onClick={() => setNavNotice(null)}
                aria-label="Dismiss notice"
                className="cursor-pointer rounded p-0.5 text-[#5F5F69] hover:text-[#18171D]"
              >
                <X size={14} />
              </button>
            </div>
          ) : null}

          {/* Page Header */}
          <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-geist text-[24px] leading-[1.2] font-semibold text-[#18171D] lg:text-[26px]">
                {title}
              </h1>
              <p className="mt-1 font-geist text-[13.5px] leading-[1.4] font-normal text-[#5F5F69] lg:text-[14px]">
                {subtitle}
              </p>
            </div>

            {headerRight ? (
              <div className="flex flex-wrap items-center gap-2.5">{headerRight}</div>
            ) : null}
          </header>

          {children}
        </main>
      </div>

      {/* Global Call Notifications (C51 & C51b) + Interactive Call Lobby/Session + Demo Controls */}
      <CallNotificationBanner />
      <CallSessionModal />
      <DemoControls />
    </div>
  );
}
