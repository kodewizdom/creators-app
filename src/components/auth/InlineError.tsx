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
      className="flex w-full items-center gap-[6px] font-inter text-[12px] leading-[16px] font-normal text-error-inline short:gap-[5px] short:text-[11px] short:leading-[14px]"
    >
      <Warning
        size={14}
        weight="regular"
        className="shrink-0 short:h-[12px] short:w-[12px]"
        aria-hidden="true"
      />
      <span>{message}</span>
    </p>
  );
}
