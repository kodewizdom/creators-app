import { DeviceMobile, Envelope } from '@phosphor-icons/react';
import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { InlineError } from '../components/auth/InlineError';
import { PrimaryButton } from '../components/auth/PrimaryButton';
import { SocialButton } from '../components/auth/SocialButton';
import { Textfield } from '../components/auth/Textfield';
import { useApp } from '../context/AppContext';

type AuthInputMode = 'email' | 'phone';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateIdentifier(mode: AuthInputMode, rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  if (mode === 'email') {
    return EMAIL_PATTERN.test(trimmed) ? null : 'Please enter a valid email address.';
  }

  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15
    ? null
    : 'Please enter a valid mobile number.';
}

export function AuthPage() {
  const navigate = useNavigate();
  const { pendingAuth, beginEmailAuth, beginPhoneAuth, loginWithSocial } = useApp();

  const [mode, setMode] = useState<AuthInputMode>(pendingAuth?.method ?? 'email');
  const [email, setEmail] = useState(
    pendingAuth?.method === 'email' ? pendingAuth.identifier : '',
  );
  const [phone, setPhone] = useState(
    pendingAuth?.method === 'phone' ? pendingAuth.identifier : '',
  );
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();

  const currentValue = mode === 'email' ? email : phone;
  const isFilled = currentValue.trim().length > 0;

  const handleToggleMode = () => {
    setMode((prev) => (prev === 'email' ? 'phone' : 'email'));
    setError(null);
  };

  const handleChange = (nextValue: string) => {
    if (mode === 'email') {
      setEmail(nextValue);
    } else {
      setPhone(nextValue);
    }

    if (error) {
      setError(null);
    }
  };

  const handleBlur = () => {
    if (!isFilled) return;
    const validationError = validateIdentifier(mode, currentValue);
    if (validationError) {
      setError(validationError);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFilled) return;

    const validationError = validateIdentifier(mode, currentValue);
    if (validationError) {
      setError(validationError);
      inputRef.current?.focus();
      return;
    }

    const result = mode === 'email' ? beginEmailAuth(email) : beginPhoneAuth(phone);
    navigate(result.redirectTo);
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    const emailHint = mode === 'email' && email.trim() ? email.trim() : undefined;
    const result = loginWithSocial(provider, emailHint);
    if (result.redirectTo) {
      navigate(result.redirectTo);
    }
  };

  const socialFooter =
    mode === 'email' ? (
      <>
        <SocialButton provider="google" onClick={() => handleSocialLogin('google')} />
        <SocialButton provider="apple" onClick={() => handleSocialLogin('apple')} />
      </>
    ) : undefined;

  return (
    <AuthLayout backdropVariant="auth" cardWidth="auth" footer={socialFooter}>
      <img
        src="/images/brand-mark.png"
        alt="Creators.app"
        width={72}
        height={72}
        className="h-[72px] w-[72px] shrink-0 rounded-full object-cover short:h-[58px] short:w-[58px]"
      />

      <div className="flex w-full flex-col items-stretch gap-1 text-center">
        <h1 className="font-geist text-[20px] leading-[28px] font-semibold text-text-primary short:text-[17px] short:leading-[23px]">
          Welcome to Creators.app
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary short:text-[13.5px] short:leading-[20px]">
          Please sign in or sign up below.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-6 short:gap-[19px]"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="font-geist text-[16px] leading-[24px] font-semibold text-text-primary short:text-[13.5px] short:leading-[20px]"
          >
            {mode === 'email' ? 'Email' : 'Mobile number'}
          </label>

          <button
            type="button"
            onClick={handleToggleMode}
            className="flex cursor-pointer items-center gap-[6px] font-geist text-[16px] leading-[24px] font-semibold text-text-secondary transition-colors hover:text-text-action focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:gap-[5px] short:text-[13.5px] short:leading-[20px]"
          >
            {mode === 'email' ? (
              <>
                <DeviceMobile
                  size={16}
                  weight="regular"
                  className="short:h-[14px] short:w-[14px]"
                  aria-hidden="true"
                />
                <span>Use Mobile Number</span>
              </>
            ) : (
              <>
                <Envelope
                  size={16}
                  weight="regular"
                  className="short:h-[14px] short:w-[14px]"
                  aria-hidden="true"
                />
                <span>Use Email</span>
              </>
            )}
          </button>
        </div>

        <div className="flex w-full flex-col gap-2">
          <Textfield
            ref={inputRef}
            id={inputId}
            name={mode === 'email' ? 'email' : 'phone'}
            type={mode === 'email' ? 'email' : 'tel'}
            inputMode={mode === 'email' ? 'email' : 'tel'}
            autoComplete={mode === 'email' ? 'email' : 'tel'}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={mode === 'email' ? 'you@email.com' : '+91 00000 00000'}
            value={currentValue}
            hasError={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            required
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
          />

          {error ? <InlineError id={errorId} message={error} /> : null}
        </div>

        <PrimaryButton type="submit" disabled={!isFilled}>
          {mode === 'email' ? 'Continue with Email' : 'Send Code'}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
