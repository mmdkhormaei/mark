import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'انصراف',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="animate-fade-in fixed inset-0 z-50 grid place-items-center bg-[#1b2a4e]/45 p-5 backdrop-blur-[2px] dark:bg-black/65"
      onClick={onCancel}
    >
      <div
        className="animate-sheet-up w-full max-w-[400px] rounded-[28px] bg-white p-6 text-center shadow-[0_18px_48px_rgba(27,42,78,0.2)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl ${
            danger
              ? 'bg-[#fde8e9] text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]'
              : 'bg-[#eee9ff] text-[#5b3fd6] dark:bg-[#261f4e] dark:text-[#c8bbff]'
          }`}
        >
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 id="confirm-dialog-title" className="m-0 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
          {title}
        </h3>
        <p className="mt-2 mb-6 text-sm leading-7 text-[#646b84] dark:text-[#93a0bf]">{description}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[48px] rounded-[16px] px-4 text-sm font-extrabold transition-colors ${
              danger
                ? 'bg-[#fde8e9] text-[#c4323a] hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]'
                : 'bg-[#5b3fd6] text-white hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
