import { Eye, EyeOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';

// Optional anti-peeking screen shield during private handoffs and actions
export function PrivacyCurtain({
  label = 'Thông tin bí mật đã được che',
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);

  return (
    <div className="space-y-3">
      {hidden ? (
        <button
          type="button"
          onClick={() => setHidden(false)}
          className="flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#EDE8DF]/12 bg-[#121213] p-6 text-center transition-colors duration-150 hover:bg-[#18181A]"
        >
          <EyeOff className="mb-3 h-8 w-8 text-[#C9A66B]" strokeWidth={1.5} />
          <p className="font-display text-lg font-medium text-[#EDE8DF]">{label}</p>
          <p className="mt-1.5 text-xs text-[#A6A198]">Chạm vào màn hình để hiển thị lại khi an toàn</p>
        </button>
      ) : (
        children
      )}

      <button
        type="button"
        onClick={() => setHidden((prev) => !prev)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#EDE8DF]/12 bg-[#212124] px-4 text-sm font-medium text-[#C9A66B] transition-colors duration-150 hover:bg-[#2A2A2E] active:scale-[0.98] cursor-pointer"
      >
        {hidden ? (
          <Eye className="h-4 w-4" strokeWidth={1.5} />
        ) : (
          <EyeOff className="h-4 w-4" strokeWidth={1.5} />
        )}
        <span>{hidden ? 'Hiện lại nội dung' : 'Che màn hình nhanh'}</span>
      </button>
    </div>
  );
}
