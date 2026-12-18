import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export const USERS_STORAGE_KEY = 'creators_app_users';
export const SESSION_STORAGE_KEY = 'creators_app_session';
export const AVAILABILITY_STORAGE_KEY = 'creators_app_availability';

export const SEED_EXISTING_EMAIL = 'aanya@example.com';
export const SEED_EXISTING_PASSWORD = 'Password@123';
export const SEED_EXISTING_PHONE = '+91 98765 43210';
export const SEED_VALID_OTP = '123456';
export const INITIAL_TAKEN_USERNAMES = ['aanya', 'admin', 'creator', 'creators'] as const;

export const ROUTES = {
  landing: '/',
  auth: '/auth',
  authLogin: '/auth/login',
  authSignup: '/auth/signup',
  authOtp: '/auth/otp',
  authForgotPassword: '/auth/forgot-password',
  authCheckInbox: '/auth/check-inbox',
  onboardingProfile: '/onboarding/profile',
  onboardingWebsite: '/onboarding/website',
  bookings: '/bookings',
  bookingsAvailability: '/bookings/availability',
} as const;

export type AuthMethod = 'email' | 'phone' | 'google' | 'apple';
export type AccountType = 'existing' | 'new';
export type BookingStatus = 'pending' | 'upcoming' | 'declined' | 'cancelled' | 'completed';
export type WebsiteColorTheme = 'purple' | 'charcoal' | 'orange' | 'red';
export type WebsiteFontTheme = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist';
export type CallsPreviewMode = 'default' | 'ten_min_before' | 'started';
export type CallNotificationMode = null | 'ten_min_before' | 'started';

export interface ActiveCallSession {
  callId: string;
  mode: 'lobby' | 'live';
}

export interface StoredUser {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  themeColor: WebsiteColorTheme;
  themeFont: WebsiteFontTheme;
  profileCompleted: boolean;
  onboardingCompleted: boolean;
  bookingsSetupComplete: boolean;
}

export interface StoredSession {
  authMethod: AuthMethod;
  identifier: string;
  email: string;
  phone: string;
  username: string;
  user: StoredUser;
}

export interface PendingAuthState {
  method: 'email' | 'phone';
  identifier: string;
  accountType: AccountType;
}

export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  websitePublished: boolean;
  websiteColor: WebsiteColorTheme;
  websiteFont: WebsiteFontTheme;
}

export interface AuthState {
  isAuthenticated: boolean;
  accountType: AccountType | null;
  authMethod: AuthMethod | null;
  identifier: string;
  onboardingComplete: boolean;
  creator: CreatorProfile;
}

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

export interface DayAvailability {
  day: string;
  enabled: boolean;
  slots: TimeSlot[];
}

export interface CallRequest {
  id: string;
  fanName: string;
  fanHandle: string;
  avatarUrl?: string;
  callType: 'video' | 'voice';
  durationMinutes: number;
  amount: number;
  scheduledAt: string;
  scheduledFullLabel?: string;
  modalScheduleLabel?: string;
  dateDayLabel?: string;
  dateNumLabel?: string;
  isToday?: boolean;
  timeRangeSummary?: string;
  startsInLabel?: string;
  opensAtLabel?: string;
  memberSince?: string;
  bookingHistoryLabel?: string;
  respondByLabel?: string;
  slotConflictNote?: string;
  topic: string;
  fullMessage?: string;
  declineReason?: string;
  declineMessage?: string;
  sendBookingLink?: boolean;
  status: BookingStatus;
}

export interface UnavailableRange {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  note: string;
}

export interface BookingRules {
  breakMinutes: number;
  noticeHours: number;
  maxDaysAhead: number;
}

export interface BookingsState {
  hasConfiguredAvailability: boolean;
  bookingsSetupComplete: boolean;
  bookings: CallRequest[];
  availability: DayAvailability[];
  unavailableDates: string[];
  unavailableRanges: UnavailableRange[];
  timezone: string;
  bookingRules: BookingRules;
  pricePerSession: number;
  sessionDurationMinutes: number;
  hasUnsavedChanges: boolean;
  isDirty: boolean;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  redirectTo?: string;
}

export interface BeginAuthResult {
  accountType: AccountType;
  redirectTo: string;
}

interface AppContextValue {
  auth: AuthState;
  users: StoredUser[];
  pendingAuth: PendingAuthState | null;
  bookingsState: BookingsState;
  callsPreviewMode: CallsPreviewMode;
  callNotificationMode: CallNotificationMode;
  activeCallSession: ActiveCallSession | null;
  takenUsernames: string[];
  getPostAuthRoute: (accountType: AccountType) => string;
  isExistingIdentifier: (identifier: string, method: 'email' | 'phone') => boolean;
  isUsernameAvailable: (username: string) => boolean;
  beginEmailAuth: (email: string) => BeginAuthResult;
  beginPhoneAuth: (phone: string) => BeginAuthResult;
  clearPendingAuth: () => void;
  registerEmailAccount: (email: string, password: string) => ActionResult;
  loginWithEmail: (email: string, password: string) => ActionResult;
  verifyPhoneOtp: (phone: string, code: string) => ActionResult;
  loginWithSocial: (provider: 'google' | 'apple', emailHint?: string) => ActionResult;
  completeProfile: (
    profile: Pick<CreatorProfile, 'firstName' | 'lastName' | 'username' | 'avatarUrl'>,
  ) => ActionResult;
  setWebsiteCustomization: (customization: {
    color?: WebsiteColorTheme;
    font?: WebsiteFontTheme;
  }) => void;
  completeWebsiteOnboarding: (customization?: {
    color?: WebsiteColorTheme;
    font?: WebsiteFontTheme;
  }) => ActionResult;
  signOut: () => void;
  setHasConfiguredAvailability: (configured: boolean) => void;
  setBookingsSetupComplete: (complete: boolean) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  declineBooking: (
    bookingId: string,
    details?: { reason: string; message: string; sendBookingLink: boolean },
  ) => void;
  cancelAllUpcomingCalls: () => void;
  restoreBookingSnapshot: (snapshot: CallRequest[]) => void;
  setAvailability: (availability: DayAvailability[]) => void;
  addUnavailableDate: (dateIso: string) => void;
  removeUnavailableDate: (dateIso: string) => void;
  addUnavailableRange: (range: Omit<UnavailableRange, 'id'>) => void;
  removeUnavailableRange: (rangeId: string) => void;
  replaceUnavailableRanges: (ranges: UnavailableRange[]) => void;
  setTimezone: (timezone: string) => void;
  setBookingRules: (rules: BookingRules) => void;
  setPricePerSession: (price: number) => void;
  setSessionDurationMinutes: (minutes: number) => void;
  setHasUnsavedChanges: (dirty: boolean) => void;
  saveAvailabilitySettings: () => void;
  setCallsPreviewMode: (mode: CallsPreviewMode) => void;
  setCallNotificationMode: (mode: CallNotificationMode) => void;
  openCallSession: (callId: string, mode: 'lobby' | 'live') => void;
  closeCallSession: () => void;
  resetDemoData: () => void;
}

export const SEED_EXISTING_USER: StoredUser = {
  email: SEED_EXISTING_EMAIL,
  phone: SEED_EXISTING_PHONE,
  password: SEED_EXISTING_PASSWORD,
  firstName: 'Aanya',
  lastName: 'Kapoor',
  username: 'aanya',
  avatarUrl: null,
  themeColor: 'purple',
  themeFont: 'Geist',
  profileCompleted: true,
  onboardingCompleted: true,
  bookingsSetupComplete: true,
};

const DEFAULT_CREATOR: CreatorProfile = {
  firstName: '',
  lastName: '',
  username: '',
  avatarUrl: null,
  websitePublished: false,
  websiteColor: 'purple',
  websiteFont: 'Geist',
};

const INITIAL_AUTH_STATE: AuthState = {
  isAuthenticated: false,
  accountType: null,
  authMethod: null,
  identifier: '',
  onboardingComplete: false,
  creator: DEFAULT_CREATOR,
};

const DEFAULT_AVAILABILITY: DayAvailability[] = [
  {
    day: 'Monday',
    enabled: true,
    slots: [
      { id: 'mon-1', start: '10:00', end: '13:00' },
      { id: 'mon-2', start: '15:00', end: '18:00' },
    ],
  },
  {
    day: 'Tuesday',
    enabled: true,
    slots: [
      { id: 'tue-1', start: '10:00', end: '13:00' },
      { id: 'tue-2', start: '14:00', end: '18:00' },
    ],
  },
  {
    day: 'Wednesday',
    enabled: true,
    slots: [{ id: 'wed-1', start: '10:00', end: '18:00' }],
  },
  {
    day: 'Thursday',
    enabled: true,
    slots: [
      { id: 'thu-1', start: '11:00', end: '13:00' },
      { id: 'thu-2', start: '14:00', end: '18:00' },
    ],
  },
  {
    day: 'Friday',
    enabled: true,
    slots: [{ id: 'fri-1', start: '10:00', end: '16:00' }],
  },
  {
    day: 'Saturday',
    enabled: true,
    slots: [{ id: 'sat-1', start: '11:00', end: '14:00' }],
  },
  { day: 'Sunday', enabled: false, slots: [] },
];

const INITIAL_UNAVAILABLE_RANGES: UnavailableRange[] = [
  {
    id: 'unavail-oct-15',
    startDate: '2026-10-15',
    endDate: '2026-10-18',
    note: 'Travelling',
  },
];

export const RECOMMENDED_BOOKING_RULES: BookingRules = {
  breakMinutes: 15,
  noticeHours: 24,
  maxDaysAhead: 30,
};

const INITIAL_BOOKINGS: CallRequest[] = [
  {
    id: 'call-priya',
    fanName: 'Priya Sharma',
    fanHandle: '@priya.wellness',
    avatarUrl: '/images/call-avatar-priya.png',
    callType: 'video',
    durationMinutes: 30,
    amount: 1500,
    scheduledAt: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    scheduledFullLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    modalScheduleLabel: 'Thu, Oct 8 · 4:00 PM · Video · 30 min · ₹1,500',
    memberSince: 'Fan since Aug 2026',
    bookingHistoryLabel: 'First-time booking',
    respondByLabel: 'Respond in 22h',
    slotConflictNote: '1 other request for this time · the first one you accept gets the slot',
    dateDayLabel: 'THU',
    dateNumLabel: '8',
    timeRangeSummary: '4:00 – 4:30 PM',
    topic: '“Excited to chat about my wellness routine — first time booking!”',
    fullMessage:
      '“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”',
    status: 'pending',
  },
  {
    id: 'call-rohan',
    fanName: 'Rohan Mehta',
    fanHandle: '@rohan.lifts',
    avatarUrl: '/images/call-avatar-rohan-56f662.png',
    callType: 'voice',
    durationMinutes: 15,
    amount: 800,
    scheduledAt: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    scheduledFullLabel: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
    modalScheduleLabel: 'Fri, Oct 9 · 11:00 AM · Voice · 15 min · ₹800',
    memberSince: 'Fan since Jun 2026',
    bookingHistoryLabel: 'Booked 2 calls before',
    respondByLabel: 'Respond in 40h',
    dateDayLabel: 'FRI',
    dateNumLabel: '9',
    timeRangeSummary: '11:00 – 11:15 AM',
    topic: '“Quick fitness Q&A, following up on your last reel.”',
    fullMessage:
      '“Quick fitness Q&A, following up on your last reel. Would love to get your take on staying consistent during travel.”',
    status: 'pending',
  },
  {
    id: 'call-kabir',
    fanName: 'Kabir Singh',
    fanHandle: '@kabir.creates',
    avatarUrl: '/images/call-avatar-kabir-480190.png',
    callType: 'video',
    durationMinutes: 30,
    amount: 1500,
    scheduledAt: 'Today · 4:00 PM · Video · 30 min',
    scheduledFullLabel: 'Today · 4:00 – 4:30 PM IST',
    modalScheduleLabel: 'Today · 4:00 PM · Video · 30 min · ₹1,500',
    dateDayLabel: 'TODAY',
    dateNumLabel: '5',
    isToday: true,
    timeRangeSummary: '4:00 – 4:30 PM',
    startsInLabel: '2h 15m',
    opensAtLabel: 'Opens at 3:50 PM',
    memberSince: 'Fan since May 2026',
    bookingHistoryLabel: 'Booked 1 call before',
    topic: '“Planning my next 30 days of short-form content and brand pitch deck.”',
    fullMessage:
      '“Planning my next 30 days of short-form content and brand pitch deck. Excited to walk through my rough outline!”',
    status: 'upcoming',
  },
  {
    id: 'call-ananya',
    fanName: 'Ananya Rao',
    fanHandle: '@ananya.daily',
    avatarUrl: '/images/call-avatar-ananya-b83ebc.png',
    callType: 'voice',
    durationMinutes: 15,
    amount: 800,
    scheduledAt: 'Wed, Oct 7 · 6:00 – 6:15 PM',
    scheduledFullLabel: 'Wed, Oct 7 · 6:00 – 6:15 PM IST',
    modalScheduleLabel: 'Wed, Oct 7 · 6:00 PM · Voice · 15 min · ₹800',
    dateDayLabel: 'WED',
    dateNumLabel: '7',
    timeRangeSummary: '6:00 – 6:15 PM',
    memberSince: 'Fan since Jul 2026',
    bookingHistoryLabel: 'First-time booking',
    topic: '“Quick creator workflow & lighting setup questions.”',
    fullMessage:
      '“Quick creator workflow & lighting setup questions before I film my weekend studio series.”',
    status: 'upcoming',
  },
  {
    id: 'call-meera',
    fanName: 'Meera Iyer',
    fanHandle: '@meera.studies',
    avatarUrl: '/images/call-avatar-meera-5f922e.png',
    callType: 'video',
    durationMinutes: 30,
    amount: 1500,
    scheduledAt: 'Sat, Oct 10 · 12:00 – 12:30 PM',
    scheduledFullLabel: 'Sat, Oct 10 · 12:00 – 12:30 PM IST',
    modalScheduleLabel: 'Sat, Oct 10 · 12:00 PM · Video · 30 min · ₹1,500',
    dateDayLabel: 'SAT',
    dateNumLabel: '10',
    timeRangeSummary: '12:00 – 12:30 PM',
    memberSince: 'Fan since Sep 2026',
    bookingHistoryLabel: 'First-time booking',
    topic: '“Editorial calendar review & newsletter growth strategy.”',
    fullMessage:
      '“Editorial calendar review & newsletter growth strategy for Q4. Bringing two draft landing pages.”',
    status: 'upcoming',
  },
];

const INITIAL_BOOKINGS_STATE: BookingsState = {
  hasConfiguredAvailability: false,
  bookingsSetupComplete: false,
  bookings: INITIAL_BOOKINGS,
  availability: DEFAULT_AVAILABILITY,
  unavailableDates: ['2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18'],
  unavailableRanges: INITIAL_UNAVAILABLE_RANGES,
  timezone: 'Asia/Kolkata (IST)',
  bookingRules: RECOMMENDED_BOOKING_RULES,
  pricePerSession: 1499,
  sessionDurationMinutes: 30,
  hasUnsavedChanges: false,
  isDirty: false,
};

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizePhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function isValidThemeColor(value: unknown): value is WebsiteColorTheme {
  return value === 'purple' || value === 'charcoal' || value === 'orange' || value === 'red';
}

function isValidThemeFont(value: unknown): value is WebsiteFontTheme {
  return (
    value === 'Geist' || value === 'Figtree' || value === 'DM Sans' || value === 'Urbanist'
  );
}

function coerceStoredUser(raw: unknown): StoredUser | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const email = typeof record.email === 'string' ? record.email : '';
  const isSeededAanya = normalizeEmail(email) === normalizeEmail(SEED_EXISTING_EMAIL);

  return {
    email,
    phone: typeof record.phone === 'string' ? record.phone : '',
    password: typeof record.password === 'string' ? record.password : '',
    firstName: typeof record.firstName === 'string' ? record.firstName : '',
    lastName: typeof record.lastName === 'string' ? record.lastName : '',
    username: typeof record.username === 'string' ? record.username : '',
    avatarUrl: typeof record.avatarUrl === 'string' ? record.avatarUrl : null,
    themeColor: isValidThemeColor(record.themeColor) ? record.themeColor : 'purple',
    themeFont: isValidThemeFont(record.themeFont) ? record.themeFont : 'Geist',
    profileCompleted: Boolean(record.profileCompleted),
    onboardingCompleted: Boolean(record.onboardingCompleted),
    bookingsSetupComplete:
      typeof record.bookingsSetupComplete === 'boolean'
        ? record.bookingsSetupComplete
        : isSeededAanya,
  };
}

function saveUsersToStorage(nextUsers: StoredUser[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
    }
  } catch {
    // Ignore storage quota / privacy-mode write errors safely
  }
}

function saveSessionToStorage(session: StoredSession | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors safely
  }
}

interface StoredAvailabilityPayload {
  availability: DayAvailability[];
  unavailableDates: string[];
  unavailableRanges: UnavailableRange[];
  timezone: string;
  bookingRules: BookingRules;
  pricePerSession: number;
  sessionDurationMinutes: number;
}

function saveAvailabilityToStorage(payload: StoredAvailabilityPayload | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (!payload) {
      window.localStorage.removeItem(AVAILABILITY_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors safely
  }
}

function loadAvailabilityFromStorage(): Partial<StoredAvailabilityPayload> | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(AVAILABILITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    const next: Partial<StoredAvailabilityPayload> = {};

    if (Array.isArray(record.availability) && record.availability.length === 7) {
      next.availability = record.availability as DayAvailability[];
    }
    if (Array.isArray(record.unavailableDates)) {
      next.unavailableDates = record.unavailableDates.filter(
        (d): d is string => typeof d === 'string',
      );
    }
    if (Array.isArray(record.unavailableRanges)) {
      next.unavailableRanges = record.unavailableRanges.filter(
        (r): r is UnavailableRange =>
          Boolean(r && typeof r === 'object' && typeof (r as UnavailableRange).id === 'string'),
      );
    }
    if (typeof record.timezone === 'string' && record.timezone.trim()) {
      next.timezone = record.timezone;
    }
    if (record.bookingRules && typeof record.bookingRules === 'object') {
      const rules = record.bookingRules as Partial<BookingRules>;
      if (
        typeof rules.breakMinutes === 'number' &&
        typeof rules.noticeHours === 'number' &&
        typeof rules.maxDaysAhead === 'number'
      ) {
        next.bookingRules = {
          breakMinutes: rules.breakMinutes,
          noticeHours: rules.noticeHours,
          maxDaysAhead: rules.maxDaysAhead,
        };
      }
    }
    if (typeof record.pricePerSession === 'number' && record.pricePerSession >= 0) {
      next.pricePerSession = record.pricePerSession;
    }
    if (
      typeof record.sessionDurationMinutes === 'number' &&
      record.sessionDurationMinutes > 0
    ) {
      next.sessionDurationMinutes = record.sessionDurationMinutes;
    }

    return next;
  } catch {
    return null;
  }
}

function loadUsersFromStorage(): StoredUser[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const coerced = parsed
            .map(coerceStoredUser)
            .filter((item): item is StoredUser => item !== null);
          if (coerced.length > 0) {
            return coerced;
          }
        }
      }
    }
  } catch {
    // Fall through to seed default user
  }

  const seeded = [SEED_EXISTING_USER];
  saveUsersToStorage(seeded);
  return seeded;
}

function findUserByEmail(users: StoredUser[], email: string): StoredUser | undefined {
  const target = normalizeEmail(email);
  if (!target) return undefined;
  return users.find((u) => u.email && normalizeEmail(u.email) === target);
}

function findUserByPhone(users: StoredUser[], phone: string): StoredUser | undefined {
  const targetDigits = normalizePhoneDigits(phone);
  if (!targetDigits) return undefined;
  return users.find((u) => u.phone && normalizePhoneDigits(u.phone) === targetDigits);
}

function matchesSessionUser(candidate: StoredUser, target: StoredUser): boolean {
  if (target.email && candidate.email) {
    return normalizeEmail(candidate.email) === normalizeEmail(target.email);
  }
  if (target.phone && candidate.phone) {
    return normalizePhoneDigits(candidate.phone) === normalizePhoneDigits(target.phone);
  }
  return false;
}

function loadSessionFromStorage(users: StoredUser[]): StoredSession | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    const rawUser = coerceStoredUser(record.user);
    const emailHint = typeof record.email === 'string' ? record.email : rawUser?.email ?? '';
    const phoneHint = typeof record.phone === 'string' ? record.phone : rawUser?.phone ?? '';
    const matchedUser =
      (emailHint ? findUserByEmail(users, emailHint) : undefined) ??
      (phoneHint ? findUserByPhone(users, phoneHint) : undefined) ??
      rawUser;

    if (!matchedUser) return null;

    const method = record.authMethod;
    const authMethod: AuthMethod =
      method === 'email' || method === 'phone' || method === 'google' || method === 'apple'
        ? method
        : matchedUser.email
          ? 'email'
          : 'phone';

    const identifier =
      typeof record.identifier === 'string' && record.identifier.trim().length > 0
        ? record.identifier
        : matchedUser.email || matchedUser.phone;

    return {
      authMethod,
      identifier,
      email: matchedUser.email,
      phone: matchedUser.phone,
      username: matchedUser.username,
      user: matchedUser,
    };
  } catch {
    return null;
  }
}

function userToCreatorProfile(user: StoredUser): CreatorProfile {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    avatarUrl: user.avatarUrl,
    websitePublished: user.onboardingCompleted,
    websiteColor: user.themeColor,
    websiteFont: user.themeFont,
  };
}

function userToAuthState(
  user: StoredUser,
  authMethod: AuthMethod,
  identifier: string,
  accountType: AccountType,
): AuthState {
  return {
    isAuthenticated: true,
    accountType,
    authMethod,
    identifier,
    onboardingComplete: user.onboardingCompleted,
    creator: userToCreatorProfile(user),
  };
}

function resolvePostAuthRoute(
  user: Pick<StoredUser, 'profileCompleted' | 'onboardingCompleted'>,
): string {
  if (!user.profileCompleted) {
    return ROUTES.onboardingProfile;
  }
  if (!user.onboardingCompleted) {
    return ROUTES.onboardingWebsite;
  }
  return ROUTES.bookings;
}

function buildSessionPayload(
  user: StoredUser,
  authMethod: AuthMethod,
  identifier: string,
): StoredSession {
  return {
    authMethod,
    identifier,
    email: user.email,
    phone: user.phone,
    username: user.username,
    user,
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [initialStore] = useState(() => {
    const initialUsers = loadUsersFromStorage();
    const initialSession = loadSessionFromStorage(initialUsers);
    const initialAuth: AuthState = initialSession
      ? userToAuthState(
          initialSession.user,
          initialSession.authMethod,
          initialSession.identifier,
          initialSession.user.onboardingCompleted ? 'existing' : 'new',
        )
      : INITIAL_AUTH_STATE;

    return { initialUsers, initialSession, initialAuth };
  });

  const [users, setUsers] = useState<StoredUser[]>(initialStore.initialUsers);
  const [activeUser, setActiveUser] = useState<StoredUser | null>(
    initialStore.initialSession?.user ?? null,
  );
  const [auth, setAuth] = useState<AuthState>(initialStore.initialAuth);
  const [pendingAuth, setPendingAuth] = useState<PendingAuthState | null>(null);
  const [bookingsState, setBookingsState] = useState<BookingsState>(() => {
    const initialSetupComplete = initialStore.initialSession?.user.bookingsSetupComplete ?? false;
    const savedAvailability = loadAvailabilityFromStorage();
    return {
      ...INITIAL_BOOKINGS_STATE,
      ...(savedAvailability ?? {}),
      hasConfiguredAvailability: initialSetupComplete,
      bookingsSetupComplete: initialSetupComplete,
    };
  });
  const [callsPreviewMode, setCallsPreviewMode] = useState<CallsPreviewMode>('default');
  const [callNotificationMode, setCallNotificationMode] = useState<CallNotificationMode>(null);
  const [activeCallSession, setActiveCallSession] = useState<ActiveCallSession | null>(null);

  const takenUsernames = useMemo(() => {
    const taken = new Set<string>(INITIAL_TAKEN_USERNAMES.map((u) => u.toLowerCase()));
    for (const user of users) {
      const normalized = user.username.trim().toLowerCase();
      if (!normalized) continue;
      if (activeUser && matchesSessionUser(user, activeUser)) continue;
      taken.add(normalized);
    }
    return Array.from(taken);
  }, [users, activeUser]);

  /**
   * Figma dev note rule:
   * - Existing completed accounts skip Profile Completion (3f) and Website Builder (3g) -> /bookings
   * - New / incomplete accounts complete 3f (/onboarding/profile) -> 3g (/onboarding/website) -> /bookings
   */
  const getPostAuthRoute = useCallback((accountType: AccountType): string => {
    return accountType === 'existing' ? ROUTES.bookings : ROUTES.onboardingProfile;
  }, []);

  const isExistingIdentifier = useCallback(
    (identifier: string, method: 'email' | 'phone'): boolean => {
      if (method === 'email') {
        return Boolean(findUserByEmail(users, identifier));
      }
      return Boolean(findUserByPhone(users, identifier));
    },
    [users],
  );

  const isUsernameAvailable = useCallback(
    (username: string): boolean => {
      const normalized = username.trim().toLowerCase();
      if (!normalized) return false;
      return !takenUsernames.includes(normalized);
    },
    [takenUsernames],
  );

  const persistActiveSession = useCallback(
    (user: StoredUser, authMethod: AuthMethod, identifier: string, accountType: AccountType) => {
      const session = buildSessionPayload(user, authMethod, identifier);
      saveSessionToStorage(session);
      setActiveUser(user);
      setAuth(userToAuthState(user, authMethod, identifier, accountType));
      setBookingsState((prev) => ({
        ...prev,
        hasConfiguredAvailability: user.bookingsSetupComplete,
        bookingsSetupComplete: user.bookingsSetupComplete,
      }));
    },
    [],
  );

  const beginEmailAuth = useCallback(
    (email: string): BeginAuthResult => {
      const trimmed = email.trim();
      const existing = findUserByEmail(users, trimmed);
      const accountType: AccountType = existing ? 'existing' : 'new';
      setPendingAuth({
        method: 'email',
        identifier: existing ? existing.email : trimmed,
        accountType,
      });
      return {
        accountType,
        redirectTo: accountType === 'existing' ? ROUTES.authLogin : ROUTES.authSignup,
      };
    },
    [users],
  );

  const beginPhoneAuth = useCallback(
    (phone: string): BeginAuthResult => {
      const trimmed = phone.trim();
      const existing = findUserByPhone(users, trimmed);
      const accountType: AccountType = existing ? 'existing' : 'new';
      setPendingAuth({
        method: 'phone',
        identifier: trimmed,
        accountType,
      });
      return {
        accountType,
        redirectTo: ROUTES.authOtp,
      };
    },
    [users],
  );

  const clearPendingAuth = useCallback(() => {
    setPendingAuth(null);
  }, []);

  const registerEmailAccount = useCallback(
    (email: string, password: string): ActionResult => {
      const trimmedEmail = email.trim();
      const existing = findUserByEmail(users, trimmedEmail);
      if (existing) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newUser: StoredUser = {
        email: trimmedEmail,
        phone: '',
        password,
        firstName: '',
        lastName: '',
        username: '',
        avatarUrl: null,
        themeColor: 'purple',
        themeFont: 'Geist',
        profileCompleted: false,
        onboardingCompleted: false,
        bookingsSetupComplete: false,
      };

      const nextUsers = [...users, newUser];
      saveUsersToStorage(nextUsers);
      setUsers(nextUsers);

      persistActiveSession(newUser, 'email', trimmedEmail, 'new');
      setPendingAuth(null);

      return { ok: true, redirectTo: ROUTES.onboardingProfile };
    },
    [users, persistActiveSession],
  );

  const loginWithEmail = useCallback(
    (email: string, password: string): ActionResult => {
      const matched = findUserByEmail(users, email);

      if (!matched) {
        return { ok: false, error: 'No account found for this email.' };
      }
      if (matched.password !== password) {
        return { ok: false, error: 'Incorrect password. Try again or reset it.' };
      }

      const redirectTo = resolvePostAuthRoute(matched);
      const accountType: AccountType = matched.onboardingCompleted ? 'existing' : 'new';
      persistActiveSession(matched, 'email', matched.email, accountType);
      setPendingAuth(null);

      return { ok: true, redirectTo };
    },
    [users, persistActiveSession],
  );

  const verifyPhoneOtp = useCallback(
    (phone: string, code: string): ActionResult => {
      if (code.trim() !== SEED_VALID_OTP) {
        return { ok: false, error: "That code didn't match. Try again." };
      }

      const trimmedPhone = phone.trim();
      const matched = findUserByPhone(users, trimmedPhone);

      if (matched) {
        const redirectTo = resolvePostAuthRoute(matched);
        const accountType: AccountType = matched.onboardingCompleted ? 'existing' : 'new';
        persistActiveSession(matched, 'phone', trimmedPhone, accountType);
        setPendingAuth(null);
        return { ok: true, redirectTo };
      }

      const newPhoneUser: StoredUser = {
        email: '',
        phone: trimmedPhone,
        password: '',
        firstName: '',
        lastName: '',
        username: '',
        avatarUrl: null,
        themeColor: 'purple',
        themeFont: 'Geist',
        profileCompleted: false,
        onboardingCompleted: false,
        bookingsSetupComplete: false,
      };

      const nextUsers = [...users, newPhoneUser];
      saveUsersToStorage(nextUsers);
      setUsers(nextUsers);

      persistActiveSession(newPhoneUser, 'phone', trimmedPhone, 'new');
      setPendingAuth(null);

      return { ok: true, redirectTo: ROUTES.onboardingProfile };
    },
    [users, persistActiveSession],
  );

  const loginWithSocial = useCallback(
    (provider: 'google' | 'apple', emailHint?: string): ActionResult => {
      const hintedExisting = emailHint ? findUserByEmail(users, emailHint) : undefined;
      const socialEmail = hintedExisting ? hintedExisting.email : `${provider}.creator@example.com`;
      const existing = hintedExisting ?? findUserByEmail(users, socialEmail);

      if (existing) {
        const redirectTo = resolvePostAuthRoute(existing);
        const accountType: AccountType = existing.onboardingCompleted ? 'existing' : 'new';
        persistActiveSession(existing, provider, existing.email, accountType);
        setPendingAuth(null);
        return { ok: true, redirectTo };
      }

      const newSocialUser: StoredUser = {
        email: socialEmail,
        phone: '',
        password: '',
        firstName: '',
        lastName: '',
        username: '',
        avatarUrl: null,
        themeColor: 'purple',
        themeFont: 'Geist',
        profileCompleted: false,
        onboardingCompleted: false,
        bookingsSetupComplete: false,
      };

      const nextUsers = [...users, newSocialUser];
      saveUsersToStorage(nextUsers);
      setUsers(nextUsers);

      persistActiveSession(newSocialUser, provider, socialEmail, 'new');
      setPendingAuth(null);

      return { ok: true, redirectTo: ROUTES.onboardingProfile };
    },
    [users, persistActiveSession],
  );

  const completeProfile = useCallback(
    (
      profile: Pick<CreatorProfile, 'firstName' | 'lastName' | 'username' | 'avatarUrl'>,
    ): ActionResult => {
      const normalizedUsername = profile.username.trim().toLowerCase();
      if (!isUsernameAvailable(normalizedUsername)) {
        return { ok: false, error: 'This username is already taken.' };
      }

      const trimmedFirst = profile.firstName.trim();
      const trimmedLast = profile.lastName.trim();

      if (activeUser && auth.isAuthenticated) {
        const updatedUser: StoredUser = {
          ...activeUser,
          firstName: trimmedFirst,
          lastName: trimmedLast,
          username: normalizedUsername,
          avatarUrl: profile.avatarUrl,
          profileCompleted: true,
        };

        const nextUsers = users.some((u) => matchesSessionUser(u, activeUser))
          ? users.map((u) => (matchesSessionUser(u, activeUser) ? updatedUser : u))
          : [...users, updatedUser];

        saveUsersToStorage(nextUsers);
        setUsers(nextUsers);

        persistActiveSession(
          updatedUser,
          auth.authMethod ?? 'email',
          auth.identifier || updatedUser.email || updatedUser.phone,
          auth.accountType ?? 'new',
        );
      } else {
        setAuth((prev) => ({
          ...prev,
          creator: {
            ...prev.creator,
            firstName: trimmedFirst,
            lastName: trimmedLast,
            username: normalizedUsername,
            avatarUrl: profile.avatarUrl,
          },
        }));
      }

      return { ok: true, redirectTo: ROUTES.onboardingWebsite };
    },
    [activeUser, auth, users, isUsernameAvailable, persistActiveSession],
  );

  const setWebsiteCustomization = useCallback(
    (customization: { color?: WebsiteColorTheme; font?: WebsiteFontTheme }) => {
      const nextColor = customization.color ?? auth.creator.websiteColor;
      const nextFont = customization.font ?? auth.creator.websiteFont;

      if (activeUser && auth.isAuthenticated) {
        const updatedUser: StoredUser = {
          ...activeUser,
          themeColor: customization.color ?? activeUser.themeColor,
          themeFont: customization.font ?? activeUser.themeFont,
        };

        const nextUsers = users.some((u) => matchesSessionUser(u, activeUser))
          ? users.map((u) => (matchesSessionUser(u, activeUser) ? updatedUser : u))
          : [...users, updatedUser];

        saveUsersToStorage(nextUsers);
        setUsers(nextUsers);

        persistActiveSession(
          updatedUser,
          auth.authMethod ?? 'email',
          auth.identifier || updatedUser.email || updatedUser.phone,
          auth.accountType ?? 'new',
        );
      } else {
        setAuth((prev) => ({
          ...prev,
          creator: {
            ...prev.creator,
            websiteColor: nextColor,
            websiteFont: nextFont,
          },
        }));
      }
    },
    [activeUser, auth, users, persistActiveSession],
  );

  const completeWebsiteOnboarding = useCallback(
    (customization?: { color?: WebsiteColorTheme; font?: WebsiteFontTheme }): ActionResult => {
      const finalColor = customization?.color ?? auth.creator.websiteColor;
      const finalFont = customization?.font ?? auth.creator.websiteFont;

      if (activeUser && auth.isAuthenticated) {
        const updatedUser: StoredUser = {
          ...activeUser,
          themeColor: finalColor,
          themeFont: finalFont,
          onboardingCompleted: true,
        };

        const nextUsers = users.some((u) => matchesSessionUser(u, activeUser))
          ? users.map((u) => (matchesSessionUser(u, activeUser) ? updatedUser : u))
          : [...users, updatedUser];

        saveUsersToStorage(nextUsers);
        setUsers(nextUsers);

        persistActiveSession(
          updatedUser,
          auth.authMethod ?? 'email',
          auth.identifier || updatedUser.email || updatedUser.phone,
          'existing',
        );
      } else {
        setAuth((prev) => ({
          ...prev,
          onboardingComplete: true,
          creator: {
            ...prev.creator,
            websitePublished: true,
            websiteColor: finalColor,
            websiteFont: finalFont,
          },
        }));
      }

      return { ok: true, redirectTo: ROUTES.bookings };
    },
    [activeUser, auth, users, persistActiveSession],
  );

  const signOut = useCallback(() => {
    saveSessionToStorage(null);
    setPendingAuth(null);
    setActiveUser(null);
    setAuth(INITIAL_AUTH_STATE);
    setBookingsState((prev) => ({
      ...prev,
      hasConfiguredAvailability: false,
      bookingsSetupComplete: false,
    }));
  }, []);

  const setHasConfiguredAvailability = useCallback(
    (configured: boolean) => {
      setBookingsState((prev) => ({
        ...prev,
        hasConfiguredAvailability: configured,
        bookingsSetupComplete: configured,
      }));

      if (activeUser && auth.isAuthenticated) {
        const updatedUser: StoredUser = {
          ...activeUser,
          bookingsSetupComplete: configured,
        };

        const nextUsers = users.some((u) => matchesSessionUser(u, activeUser))
          ? users.map((u) => (matchesSessionUser(u, activeUser) ? updatedUser : u))
          : [...users, updatedUser];

        saveUsersToStorage(nextUsers);
        setUsers(nextUsers);

        const session = buildSessionPayload(
          updatedUser,
          auth.authMethod ?? 'email',
          auth.identifier || updatedUser.email || updatedUser.phone,
        );
        saveSessionToStorage(session);
        setActiveUser(updatedUser);
      }
    },
    [activeUser, auth, users],
  );

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus) => {
    setBookingsState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }));
  }, []);

  const declineBooking = useCallback(
    (
      bookingId: string,
      details?: { reason: string; message: string; sendBookingLink: boolean },
    ) => {
      setBookingsState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'declined',
                declineReason: details?.reason,
                declineMessage: details?.message,
                sendBookingLink: details?.sendBookingLink,
              }
            : b,
        ),
      }));
    },
    [],
  );

  const cancelAllUpcomingCalls = useCallback(() => {
    setBookingsState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.status === 'upcoming' ? { ...b, status: 'cancelled' } : b,
      ),
    }));
  }, []);

  const restoreBookingSnapshot = useCallback((snapshot: CallRequest[]) => {
    setBookingsState((prev) => ({
      ...prev,
      bookings: snapshot,
    }));
  }, []);

  const setAvailability = useCallback((availability: DayAvailability[]) => {
    setBookingsState((prev) => ({
      ...prev,
      availability,
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const addUnavailableDate = useCallback((dateIso: string) => {
    setBookingsState((prev) => ({
      ...prev,
      unavailableDates: prev.unavailableDates.includes(dateIso)
        ? prev.unavailableDates
        : [...prev.unavailableDates, dateIso],
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const removeUnavailableDate = useCallback((dateIso: string) => {
    setBookingsState((prev) => ({
      ...prev,
      unavailableDates: prev.unavailableDates.filter((d) => d !== dateIso),
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const addUnavailableRange = useCallback((range: Omit<UnavailableRange, 'id'>) => {
    const id = `unavail-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const datesToAdd: string[] = [];
    const cursor = new Date(`${range.startDate}T00:00:00`);
    const end = new Date(`${range.endDate}T00:00:00`);
    while (cursor <= end) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      datesToAdd.push(`${y}-${m}-${d}`);
      cursor.setDate(cursor.getDate() + 1);
    }

    setBookingsState((prev) => ({
      ...prev,
      unavailableRanges: [...prev.unavailableRanges, { ...range, id }],
      unavailableDates: Array.from(new Set([...prev.unavailableDates, ...datesToAdd])),
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const removeUnavailableRange = useCallback((rangeId: string) => {
    setBookingsState((prev) => {
      const remainingRanges = prev.unavailableRanges.filter((r) => r.id !== rangeId);
      const rebuiltDates = new Set<string>();
      for (const r of remainingRanges) {
        const cursor = new Date(`${r.startDate}T00:00:00`);
        const end = new Date(`${r.endDate}T00:00:00`);
        while (cursor <= end) {
          const y = cursor.getFullYear();
          const m = String(cursor.getMonth() + 1).padStart(2, '0');
          const d = String(cursor.getDate()).padStart(2, '0');
          rebuiltDates.add(`${y}-${m}-${d}`);
          cursor.setDate(cursor.getDate() + 1);
        }
      }
      return {
        ...prev,
        unavailableRanges: remainingRanges,
        unavailableDates: Array.from(rebuiltDates),
        hasUnsavedChanges: true,
        isDirty: true,
      };
    });
  }, []);

  const replaceUnavailableRanges = useCallback((ranges: UnavailableRange[]) => {
    const rebuiltDates = new Set<string>();
    for (const r of ranges) {
      const cursor = new Date(`${r.startDate}T00:00:00`);
      const end = new Date(`${r.endDate}T00:00:00`);
      while (cursor <= end) {
        const y = cursor.getFullYear();
        const m = String(cursor.getMonth() + 1).padStart(2, '0');
        const d = String(cursor.getDate()).padStart(2, '0');
        rebuiltDates.add(`${y}-${m}-${d}`);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    setBookingsState((prev) => ({
      ...prev,
      unavailableRanges: ranges,
      unavailableDates: Array.from(rebuiltDates),
    }));
  }, []);

  const setTimezone = useCallback((timezone: string) => {
    setBookingsState((prev) => ({
      ...prev,
      timezone,
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const setBookingRules = useCallback((bookingRules: BookingRules) => {
    setBookingsState((prev) => ({
      ...prev,
      bookingRules,
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const setPricePerSession = useCallback((price: number) => {
    setBookingsState((prev) => ({
      ...prev,
      pricePerSession: price,
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const setSessionDurationMinutes = useCallback((sessionDurationMinutes: number) => {
    setBookingsState((prev) => ({
      ...prev,
      sessionDurationMinutes,
      hasUnsavedChanges: true,
      isDirty: true,
    }));
  }, []);

  const setHasUnsavedChanges = useCallback((dirty: boolean) => {
    setBookingsState((prev) => ({
      ...prev,
      hasUnsavedChanges: dirty,
      isDirty: dirty,
    }));
  }, []);

  const saveAvailabilitySettings = useCallback(() => {
    saveAvailabilityToStorage({
      availability: bookingsState.availability,
      unavailableDates: bookingsState.unavailableDates,
      unavailableRanges: bookingsState.unavailableRanges,
      timezone: bookingsState.timezone,
      bookingRules: bookingsState.bookingRules,
      pricePerSession: bookingsState.pricePerSession,
      sessionDurationMinutes: bookingsState.sessionDurationMinutes,
    });

    setBookingsState((prev) => ({
      ...prev,
      hasConfiguredAvailability: true,
      bookingsSetupComplete: true,
      hasUnsavedChanges: false,
      isDirty: false,
    }));

    if (activeUser && auth.isAuthenticated) {
      const updatedUser: StoredUser = {
        ...activeUser,
        bookingsSetupComplete: true,
      };

      const nextUsers = users.some((u) => matchesSessionUser(u, activeUser))
        ? users.map((u) => (matchesSessionUser(u, activeUser) ? updatedUser : u))
        : [...users, updatedUser];

      saveUsersToStorage(nextUsers);
      setUsers(nextUsers);

      const session = buildSessionPayload(
        updatedUser,
        auth.authMethod ?? 'email',
        auth.identifier || updatedUser.email || updatedUser.phone,
      );
      saveSessionToStorage(session);
      setActiveUser(updatedUser);
    }
  }, [
    activeUser,
    auth,
    users,
    bookingsState.availability,
    bookingsState.unavailableDates,
    bookingsState.unavailableRanges,
    bookingsState.timezone,
    bookingsState.bookingRules,
    bookingsState.pricePerSession,
    bookingsState.sessionDurationMinutes,
  ]);

  const openCallSession = useCallback((callId: string, mode: 'lobby' | 'live') => {
    setActiveCallSession({ callId, mode });
  }, []);

  const closeCallSession = useCallback(() => {
    setActiveCallSession(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const seededUsers = [SEED_EXISTING_USER];
    const seededSession = buildSessionPayload(SEED_EXISTING_USER, 'email', SEED_EXISTING_EMAIL);
    saveUsersToStorage(seededUsers);
    saveSessionToStorage(seededSession);
    saveAvailabilityToStorage(null);
    setUsers(seededUsers);
    setActiveUser(SEED_EXISTING_USER);
    setAuth(userToAuthState(SEED_EXISTING_USER, 'email', SEED_EXISTING_EMAIL, 'existing'));
    setPendingAuth(null);
    setBookingsState({
      ...INITIAL_BOOKINGS_STATE,
      hasConfiguredAvailability: true,
      bookingsSetupComplete: true,
      bookings: INITIAL_BOOKINGS,
      availability: DEFAULT_AVAILABILITY,
    });
    setCallsPreviewMode('default');
    setCallNotificationMode(null);
    setActiveCallSession(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      auth,
      users,
      pendingAuth,
      bookingsState,
      callsPreviewMode,
      callNotificationMode,
      activeCallSession,
      takenUsernames,
      getPostAuthRoute,
      isExistingIdentifier,
      isUsernameAvailable,
      beginEmailAuth,
      beginPhoneAuth,
      clearPendingAuth,
      registerEmailAccount,
      loginWithEmail,
      verifyPhoneOtp,
      loginWithSocial,
      completeProfile,
      setWebsiteCustomization,
      completeWebsiteOnboarding,
      signOut,
      setHasConfiguredAvailability,
      setBookingsSetupComplete: setHasConfiguredAvailability,
      updateBookingStatus,
      declineBooking,
      cancelAllUpcomingCalls,
      restoreBookingSnapshot,
      setAvailability,
      addUnavailableDate,
      removeUnavailableDate,
      addUnavailableRange,
      removeUnavailableRange,
      replaceUnavailableRanges,
      setTimezone,
      setBookingRules,
      setPricePerSession,
      setSessionDurationMinutes,
      setHasUnsavedChanges,
      saveAvailabilitySettings,
      setCallsPreviewMode,
      setCallNotificationMode,
      openCallSession,
      closeCallSession,
      resetDemoData,
    }),
    [
      auth,
      users,
      pendingAuth,
      bookingsState,
      callsPreviewMode,
      callNotificationMode,
      activeCallSession,
      takenUsernames,
      getPostAuthRoute,
      isExistingIdentifier,
      isUsernameAvailable,
      beginEmailAuth,
      beginPhoneAuth,
      clearPendingAuth,
      registerEmailAccount,
      loginWithEmail,
      verifyPhoneOtp,
      loginWithSocial,
      completeProfile,
      setWebsiteCustomization,
      completeWebsiteOnboarding,
      signOut,
      setHasConfiguredAvailability,
      updateBookingStatus,
      declineBooking,
      cancelAllUpcomingCalls,
      restoreBookingSnapshot,
      setAvailability,
      addUnavailableDate,
      removeUnavailableDate,
      addUnavailableRange,
      removeUnavailableRange,
      replaceUnavailableRanges,
      setTimezone,
      setBookingRules,
      setPricePerSession,
      setSessionDurationMinutes,
      setHasUnsavedChanges,
      saveAvailabilitySettings,
      openCallSession,
      closeCallSession,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
