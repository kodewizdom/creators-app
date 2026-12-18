import { X } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BackButton } from '../components/auth/BackButton';
import { InlineError } from '../components/auth/InlineError';
import { OtpInput } from '../components/auth/OtpInput';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { ROUTES, SEED_VALID_OTP, useApp } from '../context/AppContext';

const INITIAL_SECONDS = 30;
const EMPTY_DIGITS = ['', '', '', '', '', ''];

function formatCountdown(seconds: number): string {
  return `00:${String(seconds).padStart(2, '0')}`;
}

export function OtpVerificationPage() {
  const navigate = useNavigate();
  const { pendingAuth, verifyPhoneOtp } = useApp();

  const [digits, setDigits] = useState<string[]>(EMPTY_DIGITS);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [resendCount, setResendCount] = useState(0);
  const [showDemoToast, setShowDemoToast] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const errorId = useId();

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [secondsLeft]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  if (isRedirecting) {
    return null;
  }

  if (!pendingAuth || pendingAuth.method !== 'phone') {
    return <Navigate to={ROUTES.auth} replace />;
  }

  const code = digits.join('');
  const isComplete = digits.every((d) => d.length === 1);

  const handleDigitsChange = (nextDigits: string[]) => {
    setDigits(nextDigits);
    if (error) {
      setError(null);
    }
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setError(null);
    setSecondsLeft(INITIAL_SECONDS);
    setResendCount((prev) => prev + 1);
    setShowDemoToast(true);
    inputRefs.current[0]?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isComplete) return;

    const result = verifyPhoneOtp(pendingAuth.identifier, code);
    if (!result.ok) {
      setError(result.error ?? "That code didn't match. Try again.");
      inputRefs.current[0]?.focus();
      return;
    }

    if (result.redirectTo) {
      setIsRedirecting(true);
      navigate(result.redirectTo);
    }
  };

  return (
    <>
      {showDemoToast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-border bg-card/95 px-4 py-2 shadow-auth-card backdrop-blur-xs"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#592EFF]" aria-hidden="true" />
          <span className="font-inter text-[13px] leading-[18px] font-normal text-text-primary">
            Demo SMS: Your verification code is{' '}
            <strong className="font-semibold text-text-action tabular-nums">
              {SEED_VALID_OTP}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setShowDemoToast(false)}
            aria-label="Dismiss demo SMS notification"
            className="ml-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-chip hover:text-text-action focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-text-action"
          >
            <X size={13} weight="bold" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <AuthLayout backdropVariant="onboarding" cardWidth="auth" align="stretch">
      <BackButton onClick={() => navigate(ROUTES.auth)} label="Back to phone entry" />

      <div className="flex w-full flex-col gap-1">
        <h1 className="font-geist text-[18px] leading-[28px] font-medium text-text-primary short:text-[17px] short:leading-[23px]">
          Enter verification code
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary short:text-[13.5px] short:leading-[20px]">
          We sent a 6-digit code to {pendingAuth.identifier}.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-6 short:gap-[19px]"
      >
        <div className="flex w-full flex-col gap-3 short:gap-2">
          <OtpInput
            digits={digits}
            onChange={handleDigitsChange}
            hasError={Boolean(error)}
            errorId={errorId}
            inputRefs={inputRefs}
          />

          {error ? <InlineError id={errorId} message={error} /> : null}
        </div>

        <div className="flex w-full items-center justify-center gap-1">
          <span className="font-geist text-[12px] leading-[16px] font-normal text-text-secondary short:text-[11px] short:leading-[15px]">
            Didn&apos;t get a code?
          </span>
          {secondsLeft > 0 ? (
            <span className="font-geist text-[12px] leading-[16px] font-normal tabular-nums text-text-primary short:text-[11px] short:leading-[15px]">
              Resend in {formatCountdown(secondsLeft)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="cursor-pointer font-geist text-[12px] leading-[16px] font-semibold text-text-action underline-offset-2 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:text-[11px] short:leading-[15px]"
            >
              Resend code
            </button>
          )}
          <span className="sr-only" role="status" aria-live="polite">
            {resendCount > 0 ? `Verification code resent to ${pendingAuth.identifier}.` : ''}
          </span>
        </div>

        <PrimaryButton type="submit" disabled={!isComplete}>
          Verify
        </PrimaryButton>
      </form>
    </AuthLayout>
    </>
  );
}
