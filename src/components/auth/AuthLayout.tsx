import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
  footer?: ReactNode;
  backdropVariant?: 'auth' | 'onboarding';
  cardWidth?: 'auth' | 'profile';
  align?: 'center' | 'stretch';
}

export function AuthLayout({
  children,
  footer,
  backdropVariant = 'auth',
  cardWidth = 'auth',
  align = 'center',
}: AuthLayoutProps) {
  const overlayClasses =
    backdropVariant === 'auth'
      ? 'bg-white/80 backdrop-blur-[2px]'
      : 'bg-white/50 backdrop-blur-[9.3px]';

  const isProfile = cardWidth === 'profile';
  const cardClasses = isProfile
    ? 'max-w-[440px] rounded-[16px] shadow-profile-card'
    : 'max-w-[560px] rounded-[24px] shadow-auth-card';

  const innerPaddingClasses = isProfile
    ? 'px-6 py-10 sm:px-[40px] sm:py-[48px]'
    : `px-6 pt-10 sm:px-12 sm:pt-12 ${footer ? 'pb-8' : 'pb-10 sm:pb-12'}`;

  const alignClass = align === 'center' ? 'items-center' : 'items-stretch';

  return (
    <main
      className="relative flex min-h-dvh w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-8"
      style={{ backgroundImage: "url('/images/auth-backdrop.png')" }}
    >
      <div className={`pointer-events-none fixed inset-0 ${overlayClasses}`} aria-hidden="true" />

      <div
        className={`relative z-10 w-full overflow-hidden border border-border bg-card ${cardClasses}`}
      >
        <div className={`flex flex-col ${alignClass} gap-6 ${innerPaddingClasses}`}>
          {children}
        </div>

        {footer ? (
          <>
            <div className="h-px w-full bg-divider" role="separator" />
            <div className="flex flex-col items-stretch gap-3 px-6 pt-8 pb-10 sm:px-12 sm:pt-8 sm:pb-12">
              {footer}
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
