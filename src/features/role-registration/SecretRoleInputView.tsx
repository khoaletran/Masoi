import { AlertTriangle, Check, Lock, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { getRoleById } from '@/data/roles';
import { Button, PrivacyCurtain, RoleGlyph, SurfaceCard } from '@/components/ui';

type RegistrationStep = 'HANDOFF' | 'PICK' | 'CONFIRM' | 'MASKED_NEXT';

// Strict single-device Secret Role Input:
// - Never shows remaining role counts
// - Never shows previous player selections
// - Neutral colors only (no faction color leaks)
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
        <p className="text-center text-sm text-[#EDE6D8]">Đang đối chiếu bộ bài...</p>
      </SurfaceCard>
    );
  }

  const handleConfirmChoice = async () => {
    if (!chosenRoleId || verifying) return;
    setVerifying(true);
    try {
      await registerRole(currentPlayer.id, chosenRoleId);
      if (isLastPlayer) {
        const ok = await finalizeRegistration();
        setChosenRoleId(null);
        setStep('HANDOFF');
        if (!ok) {
          // Mismatch resets cleanly to Player 1 without blaming anyone
          return;
        }
      } else {
        setChosenRoleId(null);
        setStep('MASKED_NEXT');
      }
    } finally {
      setVerifying(false);
    }
  };

  if (step === 'HANDOFF') {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-4">
        {game.registration.mismatchDetected ? (
          <SurfaceCard neutral className="border-[#C9A66B]/60">
            <div className="flex items-start gap-2.5 text-xs text-[#e4c48a]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#C9A66B]" />
              <div>
                <p className="font-semibold text-[#EDE6D8]">
                  Bộ bài đã nhập chưa khớp với tổ hợp đã chọn (Lần kiểm tra #{game.registration.attemptCount}).
                </p>
                <p className="mt-1 text-[#9EA5B3]">
                  Không công bố người nhập nhầm để giữ bí mật. Mọi người vui lòng kiểm tra kỹ lá bài trên tay và nhập lại từ đầu.
                </p>
              </div>
            </div>
          </SurfaceCard>
        ) : null}

        <SurfaceCard neutral className="text-center py-8 px-5">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A66B]/30 bg-[#141720]">
            <Shield className="h-6 w-6 text-[#C9A66B]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            Nhập vai bí mật • Bước 1/4
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
            {currentPlayer.name}
          </h2>
          <p className="mt-2 text-sm text-[#9EA5B3]">
            Hãy cầm lấy điện thoại, đảm bảo không có ai nhìn trộm màn hình của bạn.
          </p>
          <Button
            size="lg"
            fullWidth
            className="mt-6"
            onClick={() => setStep('PICK')}
          >
            Tôi đã sẵn sàng
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  if (step === 'PICK') {
    return (
      <PrivacyCurtain label="Danh sách vai trò đang được che">
        <SurfaceCard neutral>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            {currentPlayer.name} • Bước 2/4
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#EDE6D8]">
            Chọn lá bài trên tay bạn
          </h2>
          <p className="mt-1 text-xs text-[#9EA5B3]">
            Danh sách không hiển thị số lượng lá còn lại để bảo mật vai trò người trước.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2">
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
                  className="flex items-center gap-3 rounded-xl border border-[#C9A66B]/25 bg-[#151821] px-3.5 py-3 text-left hover:border-[#C9A66B] active:scale-[0.99] transition cursor-pointer"
                >
                  <RoleGlyph roleId={role.id} neutral size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#EDE6D8]">{role.name}</p>
                    <p className="truncate text-xs text-[#9EA5B3]">{role.englishName}</p>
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
        <SurfaceCard neutral className="text-center py-6 px-5">
          <div className="mx-auto mb-3 flex justify-center">
            <RoleGlyph roleId={chosenRole.id} neutral size="lg" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            {currentPlayer.name} • Bước 3/4
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
            {chosenRole.name}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#9EA5B3]">
            {chosenRole.description}
          </p>
          <p className="mt-4 text-sm font-medium text-[#EDE6D8]">
            Xác nhận đây chính xác là lá bài vật lý của bạn?
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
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
              disabled={verifying}
              onClick={() => void handleConfirmChoice()}
            >
              <Check className="h-4 w-4" />
              {verifying ? 'Đang lưu...' : 'Xác nhận'}
            </Button>
          </div>
        </SurfaceCard>
      </PrivacyCurtain>
    );
  }

  const nextPlayer = players[idx];
  return (
    <SurfaceCard neutral className="text-center py-8 px-5">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A66B]/30 bg-[#141720]">
        <Lock className="h-6 w-6 text-[#C9A66B]" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
        Bước 4/4 • Đã lưu bí mật
      </p>
      <h2 className="mt-2 font-display text-xl font-bold text-[#EDE6D8]">
        Chuyển máy cho {nextPlayer?.name ?? 'người tiếp theo'}
      </h2>
      <p className="mt-2 text-xs text-[#9EA5B3]">
        Vai trò vừa nhập đã được khóa. Không thể quay lại màn hình trước đó.
      </p>
      <Button
        size="lg"
        fullWidth
        className="mt-6"
        onClick={() => setStep('HANDOFF')}
      >
        Tiếp tục
      </Button>
    </SurfaceCard>
  );
}
