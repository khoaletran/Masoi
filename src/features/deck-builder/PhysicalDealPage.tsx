import { ArrowRight, CheckCircle2, Layers, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { getRoleById } from '@/data/roles';
import { countDeckCards } from '@/domain/balance';
import { Badge, Button, PageShell, RoleGlyph, SurfaceCard } from '@/components/ui';

export function PhysicalDealPage() {
  const navigate = useNavigate();
  const selectedDeck = useAppStore((s) => s.selectedDeck);
  const setup = useAppStore((s) => s.setupDraft);
  const startMatchFromSetup = useAppStore((s) => s.startMatchFromSetup);

  const [starting, setStarting] = useState(false);

  if (!selectedDeck || countDeckCards(selectedDeck) !== setup.playerCount) {
    return (
      <PageShell title="Chuẩn bị bài vật lý" width="default" backTo="/deck">
        <SurfaceCard>
          <p className="text-sm text-[#EDE8DF]">
            Chưa có bộ bài hợp lệ được chọn. Vui lòng quay lại bước chọn tổ hợp nhân vật.
          </p>
          <Button className="mt-4" fullWidth onClick={() => navigate('/deck')}>
            Chọn lại tổ hợp
          </Button>
        </SurfaceCard>
      </PageShell>
    );
  }

  const totalCards = countDeckCards(selectedDeck);

  const handleBeginRegistration = async () => {
    setStarting(true);
    try {
      await startMatchFromSetup();
      navigate('/play');
    } finally {
      setStarting(false);
    }
  };

  return (
    <PageShell
      title="Chia bài vật lý"
      subtitle={`Lấy đúng ${totalCards} lá từ bộ 92 lá`}
      width="default"
      backTo="/deck"
    >
      <div className="space-y-4">
        <SurfaceCard>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
              <h2 className="font-display text-base font-medium text-[#EDE8DF]">
                Danh sách lá bài cần rút
              </h2>
            </div>
            <Badge tone="gold">{totalCards} lá</Badge>
          </div>

          <div className="space-y-2">
            {Object.entries(selectedDeck).map(([roleId, qty]) => {
              const role = getRoleById(roleId);
              if (!role || qty <= 0) return null;
              return (
                <div
                  key={roleId}
                  className="flex items-center justify-between rounded-xl border border-[#EDE8DF]/8 bg-[#212124] px-3 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <RoleGlyph roleId={role.id} faction={role.faction} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-[#EDE8DF]">{role.name}</p>
                      <p className="text-xs text-[#A6A198]">{role.englishName}</p>
                    </div>
                  </div>
                  <Badge tone="neutral" className="font-mono-num px-2.5 py-1 text-xs font-medium">
                    ×{qty}
                  </Badge>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className="space-y-3 text-xs leading-relaxed text-[#A6A198]">
            <div className="flex items-start gap-2.5">
              <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A66B]" strokeWidth={1.5} />
              <p>
                <span className="font-medium text-[#EDE8DF]">Bước 1:</span> Rút đủ{' '}
                <span className="tabular-nums">{totalCards}</span> lá bài trên từ hộp bài vật lý, xáo kỹ và chia úp cho từng người chơi ngồi theo vòng tròn.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A66B]" strokeWidth={1.5} />
              <p>
                <span className="font-medium text-[#EDE8DF]">Bước 2:</span> Mỗi người tự xem bí mật lá bài trên tay mình, sau đó lần lượt cầm điện thoại để nhập vai trò vào hệ thống.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <Button
          size="lg"
          fullWidth
          disabled={starting}
          onClick={() => void handleBeginRegistration()}
        >
          <span>{starting ? 'Đang khởi tạo trận...' : 'Bắt đầu nhập vai bí mật'}</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </div>
    </PageShell>
  );
}
