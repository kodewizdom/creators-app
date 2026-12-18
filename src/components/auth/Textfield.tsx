import { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface TextfieldProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  trailingElement?: ReactNode;
}

export const Textfield = forwardRef<HTMLInputElement, TextfieldProps>(function Textfield(
  { hasError = false, trailingElement, className = '', ...props },
  ref,
) {
  const borderClass = hasError
    ? 'border-[1.5px] border-error-inline text-[#17171C]'
    : 'border border-border text-text-primary focus:border-text-action';

  return (
    <div className="relative w-full">
      <input
        ref={ref}
        aria-invalid={hasError ? 'true' : 'false'}
        className={`h-[56px] w-full rounded-[8px] bg-card px-4 font-geist text-[16px] leading-[24px] font-normal placeholder:text-text-placeholder transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-text-action/15 ${
          trailingElement ? 'pr-12' : ''
        } ${borderClass} ${className}`}
        {...props}
      />
      {trailingElement ? (
        <div className="absolute inset-y-0 right-4 flex items-center">{trailingElement}</div>
      ) : null}
    </div>
  );
});
