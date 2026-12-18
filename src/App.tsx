import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, ROUTES } from './context/AppContext';
import { AuthPage } from './pages/AuthPage';
import { AuthStepPlaceholder } from './pages/AuthStepPlaceholder';
import { LandingPage } from './pages/LandingPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.landing} element={<LandingPage />} />
          <Route path={ROUTES.auth} element={<AuthPage />} />
          <Route
            path={ROUTES.authLogin}
            element={
              <AuthStepPlaceholder
                title="Enter your password"
                screenCode="3b — Existing Account"
                description="Next auth step placeholder for existing email login."
              />
            }
          />
          <Route
            path={ROUTES.authSignup}
            element={
              <AuthStepPlaceholder
                title="Create a password"
                screenCode="3c — New Account"
                description="Next auth step placeholder for new email registration."
              />
            }
          />
          <Route
            path={ROUTES.authOtp}
            element={
              <AuthStepPlaceholder
                title="Verify your phone number"
                screenCode="3e — OTP Verification"
                description="Next auth step placeholder for 6-digit SMS code verification."
              />
            }
          />
          <Route
            path={ROUTES.onboardingProfile}
            element={
              <PlaceholderPage
                title="Profile Completion"
                routeCode="3f — PRO-001 / PRO-002"
                description="Placeholder shell for new creator avatar upload, crop, name, and username setup."
              />
            }
          />
          <Route
            path={ROUTES.onboardingWebsite}
            element={
              <PlaceholderPage
                title="Your Website (Preview + Customize)"
                routeCode="3g"
                description="Placeholder shell for creator website preview and theme customization."
              />
            }
          />
          <Route
            path={ROUTES.bookings}
            element={
              <PlaceholderPage
                title="Bookings & Calls Dashboard"
                routeCode="C0 / C1 / C23–C51b"
                description="Placeholder shell for creator calls, upcoming bookings, requests, and notifications."
              />
            }
          />
          <Route
            path={ROUTES.bookingsAvailability}
            element={
              <PlaceholderPage
                title="Availability & Pricing"
                routeCode="C5 / C25–C27 / C40–C42"
                description="Placeholder shell for configuring creator weekly hours, unavailable dates, and call pricing."
              />
            }
          />
          <Route path="*" element={<Navigate to={ROUTES.landing} replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
