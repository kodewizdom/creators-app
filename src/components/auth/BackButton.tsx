import { ArrowLeft } from '@phosphor-icons/react';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
}

export function BackButton({ onClick, label = 'Go back' }: BackButtonProps) {
  return (
    <div className="flex w-full items-center">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="-m-1.5 inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-text-action transition-colors hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action"
      >
        <ArrowLeft
          size={16}
          weight="regular"
          className="short:h-[14px] short:w-[14px]"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
