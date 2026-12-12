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
      <div className="w-full max-w-md rounded-2xl border border-[#C9A66B]/30 bg-[#1B1F2A] p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-[#C9A66B]/15 pb-3">
          <h2 className="font-display text-lg font-bold text-[#EDE6D8]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-[#9EA5B3] hover:bg-[#282E3D] hover:text-[#EDE6D8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-y-auto text-sm text-[#D6D9E0]">{children}</div>
      </div>
    </div>
  );
}
