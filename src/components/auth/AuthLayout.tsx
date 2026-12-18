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
    ? 'max-w-[440px] rounded-[16px] shadow-profile-card short:max-w-[370px] short:rounded-[14px]'
    : 'max-w-[560px] rounded-[24px] shadow-auth-card short:max-w-[454px] short:rounded-[20px]';

  const innerPaddingClasses = isProfile
    ? 'px-6 py-10 sm:px-[40px] sm:py-[48px] short:px-[32px] short:py-[34px] sm:short:px-[32px] sm:short:py-[34px]'
    : `px-6 pt-10 sm:px-12 sm:pt-12 short:px-[38px] short:pt-[38px] sm:short:px-[38px] sm:short:pt-[38px] ${
        footer
          ? 'pb-8 short:pb-[26px] sm:short:pb-[26px]'
          : 'pb-10 sm:pb-12 short:pb-[38px] sm:short:pb-[38px]'
      }`;

  const gapClasses = isProfile ? 'gap-6 short:gap-[18px]' : 'gap-6 short:gap-[19px]';
  const alignClass = align === 'center' ? 'items-center' : 'items-stretch';

  return (
    <main className="relative flex h-screen w-full overflow-x-hidden overflow-y-auto p-4">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="h-full w-full bg-[#FAFAFA] bg-cover bg-top bg-no-repeat"
          style={{ backgroundImage: "url('/images/auth-backdrop.png')" }}
        />
        <div className={`absolute inset-0 ${overlayClasses}`} />
      </div>

      <div
        className={`relative z-10 m-auto w-full overflow-hidden border border-border bg-card ${cardClasses}`}
      >
        <div className={`flex flex-col ${alignClass} ${gapClasses} ${innerPaddingClasses}`}>
          {children}
        </div>

        {footer ? (
          <>
            <div className="h-px w-full bg-divider" role="separator" />
            <div className="flex flex-col items-stretch gap-3 px-6 pt-8 pb-10 sm:px-12 sm:pt-8 sm:pb-12 short:gap-2.5 short:px-[38px] short:pt-[26px] short:pb-[38px] sm:short:px-[38px] sm:short:pt-[26px] sm:short:pb-[38px]">
              {footer}
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
