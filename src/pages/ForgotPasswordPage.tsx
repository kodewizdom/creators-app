import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BackButton } from '../components/auth/BackButton';
import { EmailChip } from '../components/auth/EmailChip';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { ROUTES, useApp } from '../context/AppContext';

interface ForgotPasswordPageProps {
  step: 'request' | 'sent';
}

export function ForgotPasswordPage({ step }: ForgotPasswordPageProps) {
  const navigate = useNavigate();
  const { pendingAuth } = useApp();
  const [resent, setResent] = useState(false);

  if (!pendingAuth || pendingAuth.method !== 'email') {
    return <Navigate to={ROUTES.auth} replace />;
  }

  const email = pendingAuth.identifier;

  const handleBack = () => {
    navigate(step === 'request' ? ROUTES.authLogin : ROUTES.authForgotPassword);
  };

  const handleResend = () => {
    setResent(true);
  };

  return (
    <AuthLayout backdropVariant="onboarding" cardWidth="auth" align="stretch">
      <BackButton
        onClick={handleBack}
        label={step === 'request' ? 'Back to password login' : 'Back to reset password'}
      />

      <EmailChip email={email} onEdit={() => navigate(ROUTES.auth)} />

      {step === 'request' ? (
        <>
          <div className="flex w-full flex-col gap-1">
            <h1 className="font-geist text-[18px] leading-[28px] font-medium text-text-primary">
              Reset your password
            </h1>
            <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary">
              We&apos;ll send a reset link to the email above.
            </p>
          </div>

          <PrimaryButton type="button" onClick={() => navigate(ROUTES.authCheckInbox)}>
            Send Reset Link
          </PrimaryButton>
        </>
      ) : (
        <>
          <div className="flex w-full flex-col gap-1">
            <h1 className="font-geist text-[18px] leading-[28px] font-medium text-text-primary">
              Check your inbox
            </h1>
            <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary">
              We&apos;ve sent a password reset link to {email}.
            </p>
          </div>

          <PrimaryButton type="button" onClick={() => navigate(ROUTES.authLogin)}>
            Back to Log In
          </PrimaryButton>

          <div className="flex w-full flex-col items-center gap-1">
            <p className="text-center font-inter text-[13px] leading-[18px] font-normal text-text-placeholder">
              Didn&apos;t get it?{' '}
              <button
                type="button"
                onClick={handleResend}
                className="cursor-pointer font-inter text-[13px] leading-[18px] font-normal text-text-placeholder underline-offset-2 transition-colors hover:text-text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action"
              >
                Resend link
              </button>
            </p>
            {resent ? (
              <p
                role="status"
                aria-live="polite"
                className="text-center font-inter text-[12px] leading-[16px] font-normal text-accent-green"
              >
                Reset link resent to {email}.
              </p>
            ) : null}
          </div>
        </>
      )}
    </AuthLayout>
  );
}
