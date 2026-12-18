import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BackButton } from '../components/auth/BackButton';
import { EmailChip } from '../components/auth/EmailChip';
import { InlineError } from '../components/auth/InlineError';
import { PasswordField } from '../components/auth/PasswordField';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { ROUTES, useApp } from '../context/AppContext';

const WEAK_PASSWORD_ERROR =
  'Password must be 8+ characters and include a letter, a number, and a symbol.';

function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^a-zA-Z0-9\s]/.test(password)
  );
}

export function SignupPasswordPage() {
  const navigate = useNavigate();
  const { pendingAuth, registerEmailAccount } = useApp();

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);
  const passwordId = useId();
  const helperId = useId();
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

  const handleBlur = () => {
    if (!isFilled) return;
    if (!isStrongPassword(password)) {
      setError(WEAK_PASSWORD_ERROR);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled) return;

    if (!isStrongPassword(password)) {
      setError(WEAK_PASSWORD_ERROR);
      passwordRef.current?.focus();
      return;
    }

    const result = registerEmailAccount(pendingAuth.identifier, password);
    if (!result.ok) {
      setError(result.error ?? 'Unable to create account.');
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
          Create a password
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary short:text-[13.5px] short:leading-[20px]">
          You&apos;re creating a new Creators.app account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-6 short:gap-[19px]"
      >
        <div className="flex w-full flex-col gap-3 short:gap-2">
          <label htmlFor={passwordId} className="sr-only">
            Create a password
          </label>
          <PasswordField
            ref={passwordRef}
            id={passwordId}
            name="new-password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            hasError={Boolean(error)}
            aria-describedby={error ? errorId : helperId}
            required
            onChange={(e) => handlePasswordChange(e.target.value)}
            onBlur={handleBlur}
          />

          {error ? (
            <InlineError id={errorId} message={error} />
          ) : (
            <p
              id={helperId}
              className="font-inter text-[12px] leading-[16px] font-normal text-text-placeholder short:text-[11px] short:leading-[14px]"
            >
              Use 8+ characters with a mix of letters, numbers &amp; symbols.
            </p>
          )}
        </div>

        <PrimaryButton type="submit" disabled={!isFilled}>
          Create Account
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
