import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BackButton } from '../components/auth/BackButton';
import { InlineError } from '../components/auth/InlineError';
import { OtpInput } from '../components/auth/OtpInput';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { ROUTES, useApp } from '../context/AppContext';

const INITIAL_SECONDS = 30;
const EMPTY_DIGITS = ['', '', '', '', '', ''];

function formatCountdown(seconds: number): string {
  return `00:${String(seconds).padStart(2, '0')}`;
}

export function OtpVerificationPage() {
  const navigate = useNavigate();
  const { pendingAuth, verifyOtp } = useApp();

  const [digits, setDigits] = useState<string[]>(EMPTY_DIGITS);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [resendCount, setResendCount] = useState(0);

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
    inputRefs.current[0]?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isComplete) return;

    const result = verifyOtp(pendingAuth.identifier, code);
    if (!result.ok) {
      setError(result.error ?? "That code didn't match. Try again.");
      inputRefs.current[0]?.focus();
      return;
    }

    if (result.redirectTo) {
      navigate(result.redirectTo);
    }
  };

  return (
    <AuthLayout backdropVariant="onboarding" cardWidth="auth" align="stretch">
      <BackButton onClick={() => navigate(ROUTES.auth)} label="Back to phone entry" />

      <div className="flex w-full flex-col gap-1">
        <h1 className="font-geist text-[18px] leading-[28px] font-medium text-text-primary">
          Enter verification code
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary">
          We sent a 6-digit code to {pendingAuth.identifier}.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-6">
        <div className="flex w-full flex-col gap-3">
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
          <span className="font-geist text-[12px] leading-[16px] font-normal text-text-secondary">
            Didn&apos;t get a code?
          </span>
          {secondsLeft > 0 ? (
            <span className="font-geist text-[12px] leading-[16px] font-normal tabular-nums text-text-primary">
              Resend in {formatCountdown(secondsLeft)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="cursor-pointer font-geist text-[12px] leading-[16px] font-semibold text-text-action underline-offset-2 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action"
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
  );
}
