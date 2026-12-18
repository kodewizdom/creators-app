import type { ButtonHTMLAttributes } from 'react';

interface SocialButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  provider: 'google' | 'apple';
}

const PROVIDER_CONFIG = {
  google: {
    label: 'Sign in with Google',
    iconSrc: '/images/google-icon.svg',
  },
  apple: {
    label: 'Sign in with Apple',
    iconSrc: '/images/apple-icon.svg',
  },
} as const;

export function SocialButton({ provider, className = '', ...props }: SocialButtonProps) {
  const { label, iconSrc } = PROVIDER_CONFIG[provider];

  return (
    <button
      type="button"
      className={`flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-[12px] border border-border bg-social-button px-6 py-2 font-geist text-[16px] leading-[24px] font-semibold text-text-primary transition-colors hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:h-[36px] short:min-h-[36px] short:gap-2 short:rounded-[10px] short:px-5 short:py-1.5 short:text-[13.5px] short:leading-[20px] ${className}`}
      {...props}
    >
      <img
        src={iconSrc}
        alt=""
        width={20}
        height={20}
        className="h-5 w-5 shrink-0 short:h-[17px] short:w-[17px]"
        aria-hidden="true"
      />
      <span>{label}</span>
    </button>
  );
}
