import { User, Warning } from '@phosphor-icons/react';
import { useId, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { InlineError } from '../components/auth/InlineError';
import { Textfield } from '../components/auth/Textfield';
import { CropPhotoModal } from '../components/onboarding/CropPhotoModal';
import { useApp } from '../context/AppContext';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

type AvatarFeedback =
  | { type: 'missing-photo'; message: string }
  | { type: 'invalid-file'; message: string }
  | null;

function sanitizeHandle(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
}

function buildUsernameSuggestions(
  firstName: string,
  lastName: string,
  typedUsername: string,
  isAvailable: (candidate: string) => boolean,
): string[] {
  const first = firstName.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const last = lastName.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = first || typedUsername.replace(/[^a-z0-9]/g, '') || 'creator';

  const candidates = [
    last ? `${base}.${last}` : `${base}.studio`,
    last ? `${base}_${last.slice(0, 1)}` : `${base}_official`,
    `its${base}`,
    `${base}01`,
    `${base}.live`,
  ];

  const unique: string[] = [];
  for (const item of candidates) {
    if (item && !unique.includes(item) && isAvailable(item)) {
      unique.push(item);
    }
    if (unique.length === 3) break;
  }
  return unique;
}

export function ProfileCompletionPage() {
  const navigate = useNavigate();
  const { auth, isUsernameAvailable, completeProfile } = useApp();

  const [firstName, setFirstName] = useState(auth.creator.firstName);
  const [lastName, setLastName] = useState(auth.creator.lastName);
  const [username, setUsername] = useState(auth.creator.username);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(auth.creator.avatarUrl);
  const [avatarFeedback, setAvatarFeedback] = useState<AvatarFeedback>(null);
  const [submitUsernameError, setSubmitUsernameError] = useState<string | null>(null);

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [pendingPhotoSrc, setPendingPhotoSrc] = useState<string | null>(null);
  const [cropInitialFailed, setCropInitialFailed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  const firstNameId = useId();
  const lastNameId = useId();
  const usernameId = useId();
  const usernameErrorId = useId();
  const urlPreviewId = useId();

  const normalizedUsername = sanitizeHandle(username);
  const isTaken = normalizedUsername.length > 0 && !isUsernameAvailable(normalizedUsername);
  const usernameError = isTaken
    ? 'This username is already taken.'
    : submitUsernameError;

  const suggestions = useMemo(
    () => buildUsernameSuggestions(firstName, lastName, normalizedUsername, isUsernameAvailable),
    [firstName, lastName, normalizedUsername, isUsernameAvailable],
  );

  const isFormFilled =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    normalizedUsername.length > 0 &&
    !isTaken;

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const isAllowedType =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      /\.(png|jpe?g)$/i.test(file.name);

    if (!isAllowedType || file.size > MAX_AVATAR_BYTES) {
      setAvatarFeedback({
        type: 'invalid-file',
        message: 'This file is too large. Please use a PNG or JPG under 5MB.',
      });
      return;
    }

    setAvatarFeedback(null);
    const shouldSimulateFailure = file.name.toLowerCase().includes('fail');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      setPendingPhotoSrc(result);
      setCropInitialFailed(shouldSimulateFailure);
      setCropModalOpen(true);
    };
    reader.onerror = () => {
      setPendingPhotoSrc(null);
      setCropInitialFailed(true);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropCancel = () => {
    setCropModalOpen(false);
    setPendingPhotoSrc(null);
    setCropInitialFailed(false);
  };

  const handleCropSave = (croppedDataUrl: string) => {
    setAvatarUrl(croppedDataUrl);
    setAvatarFeedback(null);
    setCropModalOpen(false);
    setPendingPhotoSrc(null);
    setCropInitialFailed(false);
  };

  const handleUsernameChange = (nextValue: string) => {
    setUsername(nextValue);
    if (submitUsernameError) {
      setSubmitUsernameError(null);
    }
  };

  const handlePickSuggestion = (suggestion: string) => {
    setUsername(suggestion);
    setSubmitUsernameError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isTaken) {
      setSubmitUsernameError('This username is already taken.');
      usernameRef.current?.focus();
      return;
    }

    if (!isFormFilled) return;

    if (!avatarUrl && avatarFeedback?.type !== 'missing-photo') {
      setAvatarFeedback({
        type: 'missing-photo',
        message: 'A profile photo is required',
      });
      return;
    }

    const result = completeProfile({
      firstName,
      lastName,
      username: normalizedUsername,
      avatarUrl,
    });

    if (!result.ok) {
      setSubmitUsernameError(result.error ?? 'This username is already taken.');
      usernameRef.current?.focus();
      return;
    }

    if (result.redirectTo) {
      navigate(result.redirectTo);
    }
  };

  const getContinueButtonClasses = (): string => {
    if (!isFormFilled) {
      return 'bg-disabled-bg text-disabled-text cursor-not-allowed';
    }
    if (avatarUrl) {
      return 'bg-[#592EFF] text-card hover:bg-[#4922DB] cursor-pointer';
    }
    if (avatarFeedback) {
      return 'bg-[#8A8A94] text-card hover:bg-[#767680] cursor-pointer';
    }
    return 'bg-text-action text-card hover:bg-[#2a2832] cursor-pointer';
  };

  return (
    <AuthLayout backdropVariant="onboarding" cardWidth="profile" align="center">
      <div className="flex w-full flex-col items-center gap-1.5 text-center short:gap-1">
        <h1 className="font-inter text-[28px] leading-[1.2] font-bold text-text-primary short:text-[23px]">
          Complete your profile
        </h1>
        <p className="font-inter text-[14px] leading-[20px] font-normal text-text-secondary short:text-[12px] short:leading-[17px]">
          This is how fans will see you.
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-2 short:gap-1.5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Choose profile photo"
        />

        {avatarUrl ? (
          <div className="flex flex-col items-center gap-[6px] short:gap-1">
            <button
              type="button"
              onClick={handleOpenFilePicker}
              aria-label="Replace profile photo"
              className="h-[85px] w-[85px] cursor-pointer overflow-hidden rounded-full border border-border transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:h-[72px] short:w-[72px]"
            >
              <img src={avatarUrl} alt="Profile avatar" className="h-full w-full object-cover" />
            </button>
            <button
              type="button"
              onClick={handleOpenFilePicker}
              className="cursor-pointer font-inter text-[13px] leading-[18px] font-medium text-text-secondary underline underline-offset-2 transition-colors hover:text-text-action focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:text-[11.5px] short:leading-[16px]"
            >
              Replace Photo
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleOpenFilePicker}
            aria-label="Upload profile photo"
            className={`relative flex h-[90px] w-[90px] cursor-pointer items-center justify-center rounded-full bg-[#D9D9D9] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:h-[76px] short:w-[76px] ${
              avatarFeedback ? 'ring-2 ring-error-border' : ''
            }`}
          >
            <User
              size={45}
              weight="regular"
              className="text-white short:h-[38px] short:w-[38px]"
              aria-hidden="true"
            />
            <span
              className="absolute right-0 bottom-0 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-text-primary font-inter text-[14px] leading-none font-bold text-card short:h-[19px] short:w-[19px] short:text-[12px]"
              aria-hidden="true"
            >
              +
            </span>
          </button>
        )}

        {avatarFeedback ? (
          <p
            role="alert"
            className="flex max-w-[331px] items-center justify-center gap-[6px] text-center font-inter text-[12px] leading-[16px] font-normal text-error-text short:text-[11px] short:leading-[14px]"
          >
            <Warning
              size={16}
              weight="regular"
              className="shrink-0 short:h-[14px] short:w-[14px]"
              aria-hidden="true"
            />
            <span>{avatarFeedback.message}</span>
          </p>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-6 short:gap-[18px]"
      >
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 short:gap-2.5">
          <div className="flex flex-col gap-[6px] short:gap-1">
            <label
              htmlFor={firstNameId}
              className="font-inter text-[13px] leading-[18px] font-medium text-text-secondary short:text-[11.5px] short:leading-[16px]"
            >
              First Name
            </label>
            <Textfield
              id={firstNameId}
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="First name"
              value={firstName}
              required
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-[6px] short:gap-1">
            <label
              htmlFor={lastNameId}
              className="font-inter text-[13px] leading-[18px] font-medium text-text-secondary short:text-[11.5px] short:leading-[16px]"
            >
              Last Name
            </label>
            <Textfield
              id={lastNameId}
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Last name"
              value={lastName}
              required
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="flex w-full flex-col gap-[6px] short:gap-1">
          <label
            htmlFor={usernameId}
            className="font-inter text-[13px] leading-[18px] font-medium text-text-secondary short:text-[11.5px] short:leading-[16px]"
          >
            Username
          </label>
          <Textfield
            ref={usernameRef}
            id={usernameId}
            name="username"
            type="text"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Choose a username"
            value={username}
            hasError={Boolean(usernameError)}
            aria-describedby={usernameError ? `${usernameErrorId} ${urlPreviewId}` : urlPreviewId}
            required
            onChange={(e) => handleUsernameChange(e.target.value)}
          />

          {usernameError ? (
            <div className="mt-1 flex w-full flex-col gap-2">
              <InlineError id={usernameErrorId} message={usernameError} />
              {suggestions.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-inter text-[12px] leading-[16px] font-normal text-[#73737A]">
                    Try:
                  </span>
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handlePickSuggestion(suggestion)}
                      className="cursor-pointer rounded-full bg-[#F2F2F5] px-[10px] py-[4px] font-inter text-[12px] leading-[16px] font-normal text-[#17171C] transition-colors hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <p
          id={urlPreviewId}
          className="w-full text-left font-inter text-[12px] leading-[16px] font-normal text-text-placeholder short:text-[11px] short:leading-[14px]"
        >
          creators.app/{normalizedUsername || 'username'}
        </p>

        <button
          type="submit"
          disabled={!isFormFilled}
          className={`flex h-[48px] w-full items-center justify-center rounded-[8px] px-6 py-2 font-inter text-[16px] leading-[24px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:h-[40px] short:rounded-[7px] short:px-5 short:text-[13.5px] short:leading-[20px] ${getContinueButtonClasses()}`}
        >
          Continue
        </button>
      </form>

      {cropModalOpen ? (
        <CropPhotoModal
          imageSrc={pendingPhotoSrc}
          initialFailed={cropInitialFailed}
          onCancel={handleCropCancel}
          onSave={handleCropSave}
        />
      ) : null}
    </AuthLayout>
  );
}
