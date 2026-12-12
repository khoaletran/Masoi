import { AlertTriangle, Check, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { getRoleById } from '@/data/roles';
import { Button, PrivacyCurtain, RoleGlyph, SurfaceCard } from '@/components/ui';

type RegistrationStep = 'HANDOFF' | 'PICK' | 'CONFIRM';

// Strict single-device Secret Role Input:
// - Never shows remaining role counts
// - Never shows previous player selections
// - Neutral colors only (no faction color leaks)
// - 3-step loop per player: HANDOFF -> PICK -> CONFIRM ("Xác nhận và che" -> next HANDOFF)
export function SecretRoleInputView() {
  const game = useAppStore((s) => s.activeGame)!;
  const registerRole = useAppStore((s) => s.registerRoleForPlayer);
  const finalizeRegistration = useAppStore((s) => s.finalizeRoleRegistration);

  const [step, setStep] = useState<RegistrationStep>('HANDOFF');
  const [chosenRoleId, setChosenRoleId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const players = game.players;
  const idx = game.registration.currentPlayerIndex;
  const currentPlayer = players[idx];
  const isLastPlayer = idx >= players.length - 1;

  // Distinct role choices in publicDeck (intentionally omits counts!)
  const distinctRoleIds = Object.keys(game.publicDeck).filter(
    (id) => (game.publicDeck[id] ?? 0) > 0,
  );
  const chosenRole = chosenRoleId ? getRoleById(chosenRoleId) : undefined;

  if (!currentPlayer) {
    return (
      <SurfaceCard neutral>
        <p className="text-center text-sm text-[#EDE8DF]">Đang đối chiếu bộ bài...</p>
      </SurfaceCard>
    );
  }

  const handleConfirmChoice = async () => {
    if (!chosenRoleId || verifying) return;
    setVerifying(true);
    try {
      await registerRole(currentPlayer.id, chosenRoleId);
      if (isLastPlayer) {
        await finalizeRegistration();
      }
      setChosenRoleId(null);
      setStep('HANDOFF');
    } finally {
      setVerifying(false);
    }
  };

  if (step === 'HANDOFF') {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-4">
        {game.registration.mismatchDetected ? (
          <SurfaceCard neutral className="border-[#C9A66B]/40">
            <div className="flex items-start gap-2.5 text-xs text-[#D8B982]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A66B]" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[#EDE8DF]">
                  Bộ bài đã nhập chưa khớp với tổ hợp đã chọn (Lần #{game.registration.attemptCount}).
                </p>
                <p className="mt-1 text-[#A6A198]">
                  Không công bố người nhập nhầm để giữ bí mật. Mọi người kiểm tra lại lá bài và nhập lại từ đầu.
                </p>
              </div>
            </div>
          </SurfaceCard>
        ) : null}

        <SurfaceCard neutral className="px-5 py-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EDE8DF]/10 bg-[#212124]">
            <Shield className="h-5 w-5 text-[#C9A66B]" strokeWidth={1.5} />
          </div>
          <p className="text-xs font-medium text-[#C9A66B]">
            Người <span className="tabular-nums">{idx + 1}/{players.length}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#EDE8DF]">
            Đưa máy cho {currentPlayer.name}
          </h2>
          <p className="mt-2 text-sm text-[#A6A198]">
            Giữ màn hình kín đáo trước khi mở.
          </p>
          <Button
            size="lg"
            fullWidth
            className="mt-6"
            onClick={() => setStep('PICK')}
          >
            Tôi là {currentPlayer.name}
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  if (step === 'PICK') {
    return (
      <PrivacyCurtain label="Danh sách vai trò đang được che">
        <SurfaceCard neutral>
          <p className="text-xs font-medium text-[#C9A66B]">
            {currentPlayer.name} — Chọn lá bài
          </p>
          <h2 className="mt-1 font-display text-xl font-medium text-[#EDE8DF]">
            Lá bài trên tay bạn là gì?
          </h2>
          <p className="mt-1 text-xs text-[#A6A198]">
            Không hiển thị số lượng lá còn lại để giữ bí mật người trước.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {distinctRoleIds.map((roleId) => {
              const role = getRoleById(roleId);
              if (!role) return null;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setChosenRoleId(role.id);
                    setStep('CONFIRM');
                  }}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-[#EDE8DF]/10 bg-[#212124] px-3.5 py-3 text-left transition-colors duration-150 hover:border-[#C9A66B]/60 hover:bg-[#28282C] active:scale-[0.98] cursor-pointer"
                >
                  <RoleGlyph roleId={role.id} neutral size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#EDE8DF]">{role.name}</p>
                    <p className="truncate text-xs text-[#A6A198]">{role.englishName}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      </PrivacyCurtain>
    );
  }

  if (step === 'CONFIRM' && chosenRole) {
    return (
      <PrivacyCurtain>
        <SurfaceCard neutral className="px-5 py-6 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <RoleGlyph roleId={chosenRole.id} neutral size="lg" />
          </div>
          <p className="text-xs font-medium text-[#C9A66B]">
            {currentPlayer.name} — Xác nhận
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#EDE8DF]">
            {chosenRole.name}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#A6A198]">
            {chosenRole.description}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              size="lg"
              disabled={verifying}
              onClick={() => {
                setChosenRoleId(null);
                setStep('PICK');
              }}
            >
              Chọn lại
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={verifying}
              onClick={() => void handleConfirmChoice()}
            >
              <Check className="h-4 w-4" strokeWidth={1.5} />
              {verifying ? 'Đang lưu...' : 'Xác nhận và che'}
            </Button>
          </div>
        </SurfaceCard>
      </PrivacyCurtain>
    );
  }

  return null;
}
