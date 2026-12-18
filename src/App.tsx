import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, ROUTES } from './context/AppContext';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path={ROUTES.landing}
            element={
              <PlaceholderPage
                title="Landing Page"
                routeCode="Lo-Fi Dummy"
                description="Placeholder shell for the Creators.app public landing page."
              />
            }
          />
          <Route
            path={ROUTES.auth}
            element={
              <PlaceholderPage
                title="Sign In or Sign Up"
                routeCode="3a / 3b / 3c / 3e"
                description="Placeholder shell for creator email, phone OTP, social login, and password recovery."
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
