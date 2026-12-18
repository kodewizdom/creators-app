import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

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
  durationMinutes: number;
  amount: number;
  scheduledAt: string;
  topic: string;
  status: BookingStatus;
}

export interface BookingsState {
  hasConfiguredAvailability: boolean;
  bookings: CallRequest[];
  availability: DayAvailability[];
  unavailableDates: string[];
  pricePerSession: number;
  sessionDurationMinutes: number;
  hasUnsavedChanges: boolean;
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

interface StoredAccount {
  email: string;
  password: string;
  accountType: AccountType;
  creator: CreatorProfile;
}

interface AppContextValue {
  auth: AuthState;
  pendingAuth: PendingAuthState | null;
  bookingsState: BookingsState;
  takenUsernames: string[];
  getPostAuthRoute: (accountType: AccountType) => string;
  isExistingIdentifier: (identifier: string, method: 'email' | 'phone') => boolean;
  isUsernameAvailable: (username: string) => boolean;
  beginEmailAuth: (email: string) => BeginAuthResult;
  beginPhoneAuth: (phone: string) => BeginAuthResult;
  clearPendingAuth: () => void;
  loginWithEmail: (email: string, password: string) => ActionResult;
  signupWithEmail: (email: string, password: string) => ActionResult;
  verifyOtp: (phone: string, code: string) => ActionResult;
  loginWithSocial: (provider: 'google' | 'apple', asExisting?: boolean) => ActionResult;
  completeProfile: (
    profile: Pick<CreatorProfile, 'firstName' | 'lastName' | 'username' | 'avatarUrl'>,
  ) => ActionResult;
  setWebsiteCustomization: (customization: {
    color?: WebsiteColorTheme;
    font?: WebsiteFontTheme;
  }) => void;
  completeWebsiteSetup: (customization?: {
    color?: WebsiteColorTheme;
    font?: WebsiteFontTheme;
  }) => ActionResult;
  logout: () => void;
  setHasConfiguredAvailability: (configured: boolean) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  setAvailability: (availability: DayAvailability[]) => void;
  addUnavailableDate: (dateIso: string) => void;
  removeUnavailableDate: (dateIso: string) => void;
  setPricePerSession: (price: number) => void;
  setHasUnsavedChanges: (dirty: boolean) => void;
}

const DEFAULT_CREATOR: CreatorProfile = {
  firstName: '',
  lastName: '',
  username: '',
  avatarUrl: null,
  websitePublished: false,
  websiteColor: 'purple',
  websiteFont: 'Geist',
};

const SEEDED_CREATOR: CreatorProfile = {
  firstName: 'Aanya',
  lastName: 'Sharma',
  username: 'aanya',
  avatarUrl: null,
  websitePublished: true,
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
  { day: 'Monday', enabled: true, slots: [{ id: 'mon-1', start: '10:00', end: '13:00' }] },
  { day: 'Tuesday', enabled: true, slots: [{ id: 'tue-1', start: '10:00', end: '13:00' }] },
  { day: 'Wednesday', enabled: true, slots: [{ id: 'wed-1', start: '14:00', end: '17:00' }] },
  { day: 'Thursday', enabled: true, slots: [{ id: 'thu-1', start: '14:00', end: '17:00' }] },
  { day: 'Friday', enabled: true, slots: [{ id: 'fri-1', start: '10:00', end: '12:00' }] },
  { day: 'Saturday', enabled: false, slots: [] },
  { day: 'Sunday', enabled: false, slots: [] },
];

const INITIAL_BOOKINGS: CallRequest[] = [
  {
    id: 'call-101',
    fanName: 'Priya Nair',
    fanHandle: '@priyanair',
    durationMinutes: 30,
    amount: 1499,
    scheduledAt: 'Today, 4:30 PM',
    topic: 'Portfolio review & creator growth feedback',
    status: 'pending',
  },
  {
    id: 'call-102',
    fanName: 'Rohan Mehta',
    fanHandle: '@rohanm',
    durationMinutes: 30,
    amount: 1499,
    scheduledAt: 'Today, 6:00 PM',
    topic: '1:1 content strategy & monetization Q&A',
    status: 'upcoming',
  },
];

const INITIAL_BOOKINGS_STATE: BookingsState = {
  hasConfiguredAvailability: false,
  bookings: INITIAL_BOOKINGS,
  availability: DEFAULT_AVAILABILITY,
  unavailableDates: [],
  pricePerSession: 1499,
  sessionDurationMinutes: 30,
  hasUnsavedChanges: false,
};

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizePhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(INITIAL_AUTH_STATE);
  const [pendingAuth, setPendingAuth] = useState<PendingAuthState | null>(null);
  const [bookingsState, setBookingsState] = useState<BookingsState>(INITIAL_BOOKINGS_STATE);
  const [takenUsernames, setTakenUsernames] = useState<string[]>([...INITIAL_TAKEN_USERNAMES]);
  const [accounts, setAccounts] = useState<StoredAccount[]>([
    {
      email: SEED_EXISTING_EMAIL,
      password: SEED_EXISTING_PASSWORD,
      accountType: 'existing',
      creator: SEEDED_CREATOR,
    },
  ]);

  /**
   * Figma dev note rule:
   * - Existing accounts skip Profile Completion (3f) and Website Builder (3g) -> /bookings
   * - New accounts must complete 3f (/onboarding/profile) -> 3g (/onboarding/website) -> /bookings
   */
  const getPostAuthRoute = useCallback((accountType: AccountType): string => {
    return accountType === 'existing' ? ROUTES.bookings : ROUTES.onboardingProfile;
  }, []);

  const isExistingIdentifier = useCallback(
    (identifier: string, method: 'email' | 'phone'): boolean => {
      if (method === 'email') {
        const normalized = normalizeEmail(identifier);
        return accounts.some((acc) => normalizeEmail(acc.email) === normalized);
      }
      return normalizePhoneDigits(identifier) === normalizePhoneDigits(SEED_EXISTING_PHONE);
    },
    [accounts],
  );

  const isUsernameAvailable = useCallback(
    (username: string): boolean => {
      const normalized = username.trim().toLowerCase();
      if (!normalized) return false;
      return !takenUsernames.some((taken) => taken.toLowerCase() === normalized);
    },
    [takenUsernames],
  );

  const beginEmailAuth = useCallback(
    (email: string): BeginAuthResult => {
      const trimmed = email.trim();
      const accountType: AccountType = isExistingIdentifier(trimmed, 'email') ? 'existing' : 'new';
      setPendingAuth({
        method: 'email',
        identifier: trimmed,
        accountType,
      });
      return {
        accountType,
        redirectTo: accountType === 'existing' ? ROUTES.authLogin : ROUTES.authSignup,
      };
    },
    [isExistingIdentifier],
  );

  const beginPhoneAuth = useCallback(
    (phone: string): BeginAuthResult => {
      const trimmed = phone.trim();
      const accountType: AccountType = isExistingIdentifier(trimmed, 'phone') ? 'existing' : 'new';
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
    [isExistingIdentifier],
  );

  const clearPendingAuth = useCallback(() => {
    setPendingAuth(null);
  }, []);

  const loginWithEmail = useCallback(
    (email: string, password: string): ActionResult => {
      const normalized = normalizeEmail(email);
      const matched = accounts.find((acc) => normalizeEmail(acc.email) === normalized);

      if (!matched) {
        return { ok: false, error: 'No account found for this email.' };
      }
      if (matched.password !== password) {
        return { ok: false, error: 'Incorrect password. Try again or reset it.' };
      }

      const redirectTo = getPostAuthRoute('existing');
      setPendingAuth(null);
      setAuth({
        isAuthenticated: true,
        accountType: 'existing',
        authMethod: 'email',
        identifier: matched.email,
        onboardingComplete: true,
        creator: matched.creator,
      });
      return { ok: true, redirectTo };
    },
    [accounts, getPostAuthRoute],
  );

  const signupWithEmail = useCallback(
    (email: string, password: string): ActionResult => {
      const trimmedEmail = email.trim();
      const newAccount: StoredAccount = {
        email: trimmedEmail,
        password,
        accountType: 'new',
        creator: DEFAULT_CREATOR,
      };
      setAccounts((prev) => [...prev, newAccount]);

      const redirectTo = getPostAuthRoute('new');
      setPendingAuth(null);
      setAuth({
        isAuthenticated: true,
        accountType: 'new',
        authMethod: 'email',
        identifier: trimmedEmail,
        onboardingComplete: false,
        creator: DEFAULT_CREATOR,
      });
      return { ok: true, redirectTo };
    },
    [getPostAuthRoute],
  );

  const verifyOtp = useCallback(
    (phone: string, code: string): ActionResult => {
      if (code.trim() !== SEED_VALID_OTP) {
        return { ok: false, error: "That code didn't match. Try again." };
      }

      const isExisting = isExistingIdentifier(phone, 'phone');
      const accountType: AccountType = isExisting ? 'existing' : 'new';
      const redirectTo = getPostAuthRoute(accountType);

      setPendingAuth(null);
      setAuth({
        isAuthenticated: true,
        accountType,
        authMethod: 'phone',
        identifier: phone.trim(),
        onboardingComplete: isExisting,
        creator: isExisting ? SEEDED_CREATOR : DEFAULT_CREATOR,
      });
      return { ok: true, redirectTo };
    },
    [getPostAuthRoute, isExistingIdentifier],
  );

  const loginWithSocial = useCallback(
    (provider: 'google' | 'apple', asExisting = false): ActionResult => {
      const accountType: AccountType = asExisting ? 'existing' : 'new';
      const redirectTo = getPostAuthRoute(accountType);
      setPendingAuth(null);
      setAuth({
        isAuthenticated: true,
        accountType,
        authMethod: provider,
        identifier: asExisting ? SEED_EXISTING_EMAIL : `creator@${provider}.example`,
        onboardingComplete: asExisting,
        creator: asExisting ? SEEDED_CREATOR : DEFAULT_CREATOR,
      });
      return { ok: true, redirectTo };
    },
    [getPostAuthRoute],
  );

  const completeProfile = useCallback(
    (
      profile: Pick<CreatorProfile, 'firstName' | 'lastName' | 'username' | 'avatarUrl'>,
    ): ActionResult => {
      const normalizedUsername = profile.username.trim().toLowerCase();
      if (!isUsernameAvailable(normalizedUsername)) {
        return { ok: false, error: 'This username is already taken.' };
      }

      setTakenUsernames((prev) =>
        prev.includes(normalizedUsername) ? prev : [...prev, normalizedUsername],
      );
      setAuth((prev) => ({
        ...prev,
        creator: {
          ...prev.creator,
          firstName: profile.firstName.trim(),
          lastName: profile.lastName.trim(),
          username: normalizedUsername,
          avatarUrl: profile.avatarUrl,
        },
      }));
      return { ok: true, redirectTo: ROUTES.onboardingWebsite };
    },
    [isUsernameAvailable],
  );

  const setWebsiteCustomization = useCallback(
    (customization: { color?: WebsiteColorTheme; font?: WebsiteFontTheme }) => {
      setAuth((prev) => ({
        ...prev,
        creator: {
          ...prev.creator,
          websiteColor: customization.color ?? prev.creator.websiteColor,
          websiteFont: customization.font ?? prev.creator.websiteFont,
        },
      }));
    },
    [],
  );

  const completeWebsiteSetup = useCallback(
    (customization?: { color?: WebsiteColorTheme; font?: WebsiteFontTheme }): ActionResult => {
      setAuth((prev) => ({
        ...prev,
        onboardingComplete: true,
        creator: {
          ...prev.creator,
          websitePublished: true,
          websiteColor: customization?.color ?? prev.creator.websiteColor,
          websiteFont: customization?.font ?? prev.creator.websiteFont,
        },
      }));
      return { ok: true, redirectTo: ROUTES.bookings };
    },
    [],
  );

  const logout = useCallback(() => {
    setPendingAuth(null);
    setAuth(INITIAL_AUTH_STATE);
  }, []);

  const setHasConfiguredAvailability = useCallback((configured: boolean) => {
    setBookingsState((prev) => ({ ...prev, hasConfiguredAvailability: configured }));
  }, []);

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus) => {
    setBookingsState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }));
  }, []);

  const setAvailability = useCallback((availability: DayAvailability[]) => {
    setBookingsState((prev) => ({ ...prev, availability }));
  }, []);

  const addUnavailableDate = useCallback((dateIso: string) => {
    setBookingsState((prev) => ({
      ...prev,
      unavailableDates: prev.unavailableDates.includes(dateIso)
        ? prev.unavailableDates
        : [...prev.unavailableDates, dateIso],
    }));
  }, []);

  const removeUnavailableDate = useCallback((dateIso: string) => {
    setBookingsState((prev) => ({
      ...prev,
      unavailableDates: prev.unavailableDates.filter((d) => d !== dateIso),
    }));
  }, []);

  const setPricePerSession = useCallback((price: number) => {
    setBookingsState((prev) => ({ ...prev, pricePerSession: price }));
  }, []);

  const setHasUnsavedChanges = useCallback((dirty: boolean) => {
    setBookingsState((prev) => ({ ...prev, hasUnsavedChanges: dirty }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      auth,
      pendingAuth,
      bookingsState,
      takenUsernames,
      getPostAuthRoute,
      isExistingIdentifier,
      isUsernameAvailable,
      beginEmailAuth,
      beginPhoneAuth,
      clearPendingAuth,
      loginWithEmail,
      signupWithEmail,
      verifyOtp,
      loginWithSocial,
      completeProfile,
      setWebsiteCustomization,
      completeWebsiteSetup,
      logout,
      setHasConfiguredAvailability,
      updateBookingStatus,
      setAvailability,
      addUnavailableDate,
      removeUnavailableDate,
      setPricePerSession,
      setHasUnsavedChanges,
    }),
    [
      auth,
      pendingAuth,
      bookingsState,
      takenUsernames,
      getPostAuthRoute,
      isExistingIdentifier,
      isUsernameAvailable,
      beginEmailAuth,
      beginPhoneAuth,
      clearPendingAuth,
      loginWithEmail,
      signupWithEmail,
      verifyOtp,
      loginWithSocial,
      completeProfile,
      setWebsiteCustomization,
      completeWebsiteSetup,
      logout,
      setHasConfiguredAvailability,
      updateBookingStatus,
      setAvailability,
      addUnavailableDate,
      removeUnavailableDate,
      setPricePerSession,
      setHasUnsavedChanges,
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
