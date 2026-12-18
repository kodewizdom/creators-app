import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, ROUTES } from './context/AppContext';
import { AuthPage } from './pages/AuthPage';
import { AvailabilityPage } from './pages/AvailabilityPage';
import { BookingsPage } from './pages/BookingsPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPasswordPage } from './pages/LoginPasswordPage';
import { OtpVerificationPage } from './pages/OtpVerificationPage';
import { ProfileCompletionPage } from './pages/ProfileCompletionPage';
import { SignupPasswordPage } from './pages/SignupPasswordPage';
import { WebsitePreviewPage } from './pages/WebsitePreviewPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.landing} element={<LandingPage />} />
          <Route path={ROUTES.auth} element={<AuthPage />} />
          <Route path={ROUTES.authLogin} element={<LoginPasswordPage />} />
          <Route path={ROUTES.authSignup} element={<SignupPasswordPage />} />
          <Route
            path={ROUTES.authForgotPassword}
            element={<ForgotPasswordPage key="request" step="request" />}
          />
          <Route
            path={ROUTES.authCheckInbox}
            element={<ForgotPasswordPage key="sent" step="sent" />}
          />
          <Route path={ROUTES.authOtp} element={<OtpVerificationPage />} />
          <Route path={ROUTES.onboardingProfile} element={<ProfileCompletionPage />} />
          <Route path={ROUTES.onboardingWebsite} element={<WebsitePreviewPage />} />
          <Route path={ROUTES.bookings} element={<BookingsPage />} />
          <Route path={ROUTES.bookingsAvailability} element={<AvailabilityPage />} />
          <Route path="*" element={<Navigate to={ROUTES.landing} replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
