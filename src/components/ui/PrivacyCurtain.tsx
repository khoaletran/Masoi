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
    <div className="relative">
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setHidden((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A66B]/25 bg-[#202531] px-2.5 py-1 text-xs text-[#C9A66B] hover:bg-[#282E3D] cursor-pointer"
        >
          {hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {hidden ? 'Hiện lại nội dung' : 'Che màn hình nhanh'}
        </button>
      </div>
      {hidden ? (
        <div
          onClick={() => setHidden(false)}
          className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#C9A66B]/25 bg-[#101218] p-6 text-center"
        >
          <EyeOff className="mb-2 h-8 w-8 text-[#C9A66B]" />
          <p className="font-display text-base font-semibold text-[#EDE6D8]">{label}</p>
          <p className="mt-1 text-xs text-[#9EA5B3]">Chạm vào đây để hiển thị lại khi an toàn</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
