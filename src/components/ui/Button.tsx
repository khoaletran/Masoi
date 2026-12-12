import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'neutral' | 'danger' | 'ghost';
type ButtonSize = 'md' | 'lg' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#C9A66B] text-[#101218] font-semibold hover:bg-[#d5b57e] active:scale-[0.99] shadow-md shadow-black/40 border border-[#e3c693]/50',
  secondary:
    'bg-[#202531] text-[#EDE6D8] font-medium hover:bg-[#282E3D] border border-[#C9A66B]/30 active:scale-[0.99]',
  neutral:
    'bg-[#202531] text-[#EDE6D8] font-medium hover:bg-[#282E3D] border border-[#C9A66B]/35 active:scale-[0.99]',
  danger:
    'bg-[#A63D46] text-[#EDE6D8] font-semibold hover:bg-[#b84953] border border-[#d66c75]/35 active:scale-[0.99]',
  ghost:
    'bg-transparent text-[#9EA5B3] hover:text-[#EDE6D8] hover:bg-[#202531]/60 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-sm rounded-lg',
  md: 'min-h-[48px] px-4 py-2.5 text-sm rounded-xl',
  lg: 'min-h-[54px] px-5 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none select-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
