interface EmailChipProps {
  email: string;
  onEdit: () => void;
}

export function EmailChip({ email, onEdit }: EmailChipProps) {
  return (
    <div className="flex h-[56px] w-full items-center justify-between gap-3 rounded-[8px] bg-chip px-4 short:h-[46px] short:rounded-[7px] short:px-[14px]">
      <span className="truncate font-geist text-[16px] leading-[24px] font-normal text-text-primary short:text-[13.5px] short:leading-[20px]">
        {email}
      </span>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 cursor-pointer font-geist text-[16px] leading-[24px] font-semibold text-text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:text-[13.5px] short:leading-[20px]"
      >
        Edit
      </button>
    </div>
  );
}
