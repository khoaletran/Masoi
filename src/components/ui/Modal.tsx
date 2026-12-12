import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#EDE8DF]/12 bg-[#18181A] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#EDE8DF]/8 pb-3">
          <h2 className="font-display text-lg font-medium text-[#EDE8DF]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-[#A6A198] transition-colors duration-150 hover:bg-[#212124] hover:text-[#EDE8DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A66B] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-y-auto text-sm text-[#EDE8DF]">{children}</div>
      </div>
    </div>
  );
}
