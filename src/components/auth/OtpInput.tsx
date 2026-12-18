import type { ClipboardEvent, KeyboardEvent, MutableRefObject } from 'react';

interface OtpInputProps {
  digits: string[];
  onChange: (nextDigits: string[]) => void;
  hasError?: boolean;
  errorId?: string;
  inputRefs: MutableRefObject<Array<HTMLInputElement | null>>;
}

const OTP_LENGTH = 6;

export function OtpInput({
  digits,
  onChange,
  hasError = false,
  errorId,
  inputRefs,
}: OtpInputProps) {
  const focusBox = (index: number) => {
    const target = inputRefs.current[index];
    if (target) {
      target.focus();
      target.select();
    }
  };

  const handleChange = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/\D/g, '');
    const next = [...digits];

    if (clean.length === 0) {
      next[index] = '';
      onChange(next);
      return;
    }

    if (clean.length >= OTP_LENGTH) {
      const filled = clean.slice(0, OTP_LENGTH).split('');
      onChange(filled);
      focusBox(OTP_LENGTH - 1);
      return;
    }

    if (clean.length === 1) {
      next[index] = clean;
      onChange(next);
      if (index < OTP_LENGTH - 1) {
        focusBox(index + 1);
      }
      return;
    }

    // Handle typing into a box that already holds a digit (length 2) vs short paste/autofill
    if (digits[index] && clean.length === 2) {
      const typedDigit = clean[0] === digits[index] ? clean[1] : clean[0];
      next[index] = typedDigit;
      onChange(next);
      if (index < OTP_LENGTH - 1) {
        focusBox(index + 1);
      }
      return;
    }

    let lastFilled = index;
    for (let offset = 0; offset < clean.length && index + offset < OTP_LENGTH; offset += 1) {
      next[index + offset] = clean[offset];
      lastFilled = index + offset;
    }
    onChange(next);
    focusBox(Math.min(lastFilled + 1, OTP_LENGTH - 1));
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        onChange(next);
      } else if (index > 0) {
        next[index - 1] = '';
        onChange(next);
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;

    if (pasted.length >= OTP_LENGTH) {
      onChange(pasted.slice(0, OTP_LENGTH).split(''));
      focusBox(OTP_LENGTH - 1);
      return;
    }

    const next = [...digits];
    let lastFilled = index;
    for (let offset = 0; offset < pasted.length && index + offset < OTP_LENGTH; offset += 1) {
      next[index + offset] = pasted[offset];
      lastFilled = index + offset;
    }
    onChange(next);
    focusBox(Math.min(lastFilled + 1, OTP_LENGTH - 1));
  };

  const boxStateClasses = hasError
    ? 'border-[1.5px] border-error-inline text-error-inline'
    : 'border border-border text-[#17171C] focus:border-text-action';

  return (
    <fieldset className="w-full border-0 p-0">
      <legend className="sr-only">6-digit verification code</legend>
      <div className="flex w-full items-center justify-between gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
            aria-invalid={hasError ? 'true' : 'false'}
            aria-describedby={hasError && errorId ? errorId : undefined}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
            onFocus={(e) => e.currentTarget.select()}
            className={`h-[52px] w-[44px] rounded-[8px] bg-card text-center font-inter text-[20px] leading-[24px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-text-action/15 sm:h-[56px] sm:w-[56px] short:h-[46px] short:w-[46px] short:rounded-[7px] short:text-[17px] short:leading-[20px] sm:short:h-[46px] sm:short:w-[46px] ${boxStateClasses}`}
          />
        ))}
      </div>
    </fieldset>
  );
}
