import { Warning } from '@phosphor-icons/react';

interface InlineErrorProps {
  id?: string;
  message: string;
}

export function InlineError({ id, message }: InlineErrorProps) {
  return (
    <p
      id={id}
      role="alert"
      className="flex w-full items-center gap-[6px] font-inter text-[12px] leading-[16px] font-normal text-error-inline"
    >
      <Warning size={14} weight="regular" className="shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
