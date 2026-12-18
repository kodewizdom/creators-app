import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({
  children,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}: PrimaryButtonProps) {
  const stateClasses = disabled
    ? 'bg-disabled-bg text-disabled-text cursor-not-allowed'
    : 'bg-text-action text-card hover:bg-[#2a2832] active:bg-[#100f14] cursor-pointer';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`flex h-[48px] w-full items-center justify-center rounded-[8px] px-6 py-2 font-geist text-[16px] leading-[24px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:h-[40px] short:rounded-[7px] short:px-5 short:text-[13.5px] short:leading-[20px] ${stateClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
