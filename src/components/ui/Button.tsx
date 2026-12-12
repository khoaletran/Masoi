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
    'bg-[#C9A66B] text-[#121213] font-medium hover:bg-[#D4B47D] border border-[#DFC28E]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
  secondary:
    'bg-[#212124] text-[#EDE8DF] font-medium hover:bg-[#2A2A2E] border border-[#EDE8DF]/10',
  neutral:
    'bg-[#212124] text-[#EDE8DF] font-medium hover:bg-[#2A2A2E] border border-[#EDE8DF]/12',
  danger:
    'bg-[#A63D46] text-[#EDE8DF] font-medium hover:bg-[#B84953] border border-[#EDE8DF]/12',
  ghost:
    'bg-transparent text-[#A6A198] hover:text-[#EDE8DF] hover:bg-[#212124] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-[13px] rounded-lg',
  md: 'min-h-11 px-4 py-2 text-sm rounded-lg',
  lg: 'min-h-12 px-5 py-2.5 text-sm rounded-[10px]',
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
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A66B] cursor-pointer disabled:opacity-45 disabled:pointer-events-none select-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
