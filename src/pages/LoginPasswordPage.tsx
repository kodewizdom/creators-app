import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BackButton } from '../components/auth/BackButton';
import { EmailChip } from '../components/auth/EmailChip';
import { InlineError } from '../components/auth/InlineError';
import { PasswordField } from '../components/auth/PasswordField';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { ROUTES, useApp } from '../context/AppContext';

export function LoginPasswordPage() {
  const navigate = useNavigate();
  const { pendingAuth, loginWithEmail } = useApp();

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);
  const passwordId = useId();
  const errorId = useId();

  if (isRedirecting) {
    return null;
  }

  if (!pendingAuth || pendingAuth.method !== 'email') {
    return <Navigate to={ROUTES.auth} replace />;
  }

  const isFilled = password.length > 0;

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (error) {
      setError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled) return;

    const result = loginWithEmail(pendingAuth.identifier, password);
    if (!result.ok) {
      setError(result.error ?? 'Incorrect password. Try again or reset it.');
      passwordRef.current?.focus();
      return;
    }

    if (result.redirectTo) {
      setIsRedirecting(true);
      navigate(result.redirectTo);
    }
  };

  return (
    <AuthLayout backdropVariant="onboarding" cardWidth="auth" align="stretch">
      <BackButton onClick={() => navigate(ROUTES.auth)} label="Back to email entry" />

      <EmailChip email={pendingAuth.identifier} onEdit={() => navigate(ROUTES.auth)} />

      <div className="flex w-full flex-col gap-1">
        <h1 className="font-geist text-[18px] leading-[28px] font-medium text-text-primary short:text-[17px] short:leading-[23px]">
          Enter your password
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary short:text-[13.5px] short:leading-[20px]">
          Welcome back! Enter your password to continue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-6 short:gap-[19px]"
      >
        <div className="flex w-full flex-col gap-2">
          <label htmlFor={passwordId} className="sr-only">
            Password
          </label>
          <PasswordField
            ref={passwordRef}
            id={passwordId}
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            hasError={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            required
            onChange={(e) => handlePasswordChange(e.target.value)}
          />

          {error ? <InlineError id={errorId} message={error} /> : null}

          <div className="flex w-full justify-end">
            <Link
              to={ROUTES.authCheckInbox}
              className="font-geist text-[16px] leading-[24px] font-semibold text-text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:text-[13.5px] short:leading-[20px]"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <PrimaryButton type="submit" disabled={!isFilled}>
          Log In
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
