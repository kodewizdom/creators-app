import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { ROUTES, useApp } from '../context/AppContext';

interface PlaceholderPageProps {
  title: string;
  routeCode: string;
  description: string;
}

const SCAFFOLD_ROUTES = [
  { label: 'Landing Page', path: ROUTES.landing },
  { label: 'Auth Flow', path: ROUTES.auth },
  { label: '3f — Profile Completion', path: ROUTES.onboardingProfile },
  { label: '3g — Website Builder', path: ROUTES.onboardingWebsite },
  { label: 'Bookings & Calls', path: ROUTES.bookings },
  { label: 'Availability & Pricing', path: ROUTES.bookingsAvailability },
] as const;

export function PlaceholderPage({ title, routeCode, description }: PlaceholderPageProps) {
  const { auth } = useApp();

  return (
    <main className="min-h-dvh bg-surface-subtle px-6 py-12 font-sans text-text-primary">
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-8 shadow-auth-card">
        <div className="flex items-center gap-4">
          <img
            src="/images/brand-mark.png"
            alt="Creators.app brand mark"
            className="h-12 w-12 rounded-full border border-border object-cover"
          />
          <div>
            <span className="inline-block rounded-full bg-chip px-3 py-1 text-xs font-medium text-text-secondary">
              {routeCode}
            </span>
            <h1 className="mt-1 font-heading text-2xl font-semibold text-text-action">
              {title}
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm text-text-secondary">{description}</p>

        <div className="mt-6 rounded-xl border border-divider bg-social-button p-4 text-xs text-text-secondary">
          <p className="font-medium text-text-primary">Store Status</p>
          <p className="mt-1">
            Authenticated: {auth.isAuthenticated ? 'Yes' : 'No'} | Account Type:{' '}
            {auth.accountType ?? 'None'} | Onboarding Complete:{' '}
            {auth.onboardingComplete ? 'Yes' : 'No'}
          </p>
        </div>

        <nav aria-label="Scaffold route links" className="mt-6 border-t border-divider pt-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-placeholder">
            Routes
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SCAFFOLD_ROUTES.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm font-medium text-text-action transition-colors hover:bg-chip"
                >
                  <span>{item.label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
