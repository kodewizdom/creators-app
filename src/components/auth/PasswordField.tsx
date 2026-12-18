import { Eye, EyeSlash } from '@phosphor-icons/react';
import { forwardRef, useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import { Textfield } from './Textfield';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  hasError?: boolean;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ hasError = false, ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <Textfield
        ref={ref}
        type={visible ? 'text' : 'password'}
        hasError={hasError}
        trailingElement={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-pressed={visible}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="-m-1.5 inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-text-secondary transition-colors hover:text-text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action"
          >
            {visible ? (
              <EyeSlash
                size={20}
                weight="regular"
                className="short:h-[17px] short:w-[17px]"
                aria-hidden="true"
              />
            ) : (
              <Eye
                size={20}
                weight="regular"
                className="short:h-[17px] short:w-[17px]"
                aria-hidden="true"
              />
            )}
          </button>
        }
        {...props}
      />
    );
  },
);
