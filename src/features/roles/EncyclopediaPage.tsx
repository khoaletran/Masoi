import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_ROLES, EXPANSION_LABELS, getRoleName } from '@/data/roles';
import type { Expansion, Faction, RoleDefinition } from '@/domain/types';
import { Badge, Modal, PageShell, RoleGlyph, SurfaceCard } from '@/components/ui';

export function EncyclopediaPage() {
  const [query, setQuery] = useState('');
  const [expansionFilter, setExpansionFilter] = useState<Expansion | 'all'>('all');
  const [factionFilter, setFactionFilter] = useState<Faction | 'all'>('all');
  const [onlySupported, setOnlySupported] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ROLES.filter((role) => {
      if (onlySupported && !role.supported) return false;
      if (expansionFilter !== 'all' && role.expansion !== expansionFilter) return false;
      if (factionFilter !== 'all' && role.faction !== factionFilter) return false;
      if (!q) return true;
      return (
        role.name.toLowerCase().includes(q) ||
        role.englishName.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q)
      );
    });
  }, [query, expansionFilter, factionFilter, onlySupported]);

  return (
    <PageShell
      title="Kho 64 nhân vật"
      subtitle={`${filtered.length}/${ALL_ROLES.length} vai trò Ultimate Werewolf`}
      backTo="/"
    >
      <div className="space-y-3">
        <SurfaceCard>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9EA5B3]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên tiếng Việt, tiếng Anh hoặc kỹ năng..."
              className="w-full rounded-xl border border-[#C9A66B]/20 bg-[#141720] py-2.5 pl-9 pr-3 text-sm text-[#EDE6D8] placeholder:text-[#7c8392] focus:border-[#C9A66B] focus:outline-none"
            />
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <select
              aria-label="Lọc theo bộ mở rộng"
              value={expansionFilter}
              onChange={(e) => setExpansionFilter(e.target.value as Expansion | 'all')}
              className="rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
            >
              <option value="all">Tất cả 9 nhóm (64)</option>
              {(Object.keys(EXPANSION_LABELS) as Expansion[]).map((exp) => (
                <option key={exp} value={exp}>
                  {EXPANSION_LABELS[exp]}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo phe"
              value={factionFilter}
              onChange={(e) => setFactionFilter(e.target.value as Faction | 'all')}
              className="rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
            >
              <option value="all">Tất cả phe</option>
              <option value="villager">Phe Dân làng</option>
              <option value="werewolf">Phe Ma sói</option>
              <option value="third_party">Phe thứ ba</option>
            </select>
          </div>

          <label className="mt-2.5 flex items-center justify-between text-xs text-[#D6D9E0] cursor-pointer">
            <span>Chỉ hiện vai đã hỗ trợ logic trong MVP (32)</span>
            <input
              type="checkbox"
              checked={onlySupported}
              onChange={(e) => setOnlySupported(e.target.checked)}
              className="h-4 w-4 accent-[#C9A66B]"
            />
          </label>
        </SurfaceCard>

        <div className="space-y-2">
          {filtered.map((role) => {
            const scoreLabel =
              role.balanceScore === null
                ? 'Chưa rõ'
                : role.balanceScore > 0
                  ? `+${role.balanceScore}`
                  : String(role.balanceScore);
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role)}
                className="w-full rounded-2xl border border-[#C9A66B]/20 bg-[#1B1F2A] p-3 text-left hover:border-[#C9A66B]/55 transition cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <RoleGlyph roleId={role.id} faction={role.faction} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-display text-base font-bold text-[#EDE6D8]">
                        {role.name}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge tone="neutral">{scoreLabel}</Badge>
                        {!role.supported ? (
                          <Badge tone="gold">Phase 7</Badge>
                        ) : null}
                      </div>
                    </div>
                    <p className="text-xs text-[#C9A66B]">
                      {role.englishName} · {EXPANSION_LABELS[role.expansion]}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#9EA5B3]">
                      {role.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(selectedRole)}
        title={selectedRole ? `${selectedRole.name} (${selectedRole.englishName})` : ''}
        onClose={() => setSelectedRole(null)}
      >
        {selectedRole ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Badge
                tone={
                  selectedRole.faction === 'werewolf'
                    ? 'wolf'
                    : selectedRole.faction === 'third_party'
                      ? 'third_party'
                      : 'villager'
                }
              >
                {selectedRole.faction === 'werewolf'
                  ? 'Phe Ma sói'
                  : selectedRole.faction === 'third_party'
                    ? 'Phe thứ ba'
                    : 'Phe Dân làng'}
              </Badge>
              <Badge tone="neutral">
                Điểm cân bằng:{' '}
                {selectedRole.balanceScore === null
                  ? 'Chưa đối chiếu'
                  : selectedRole.balanceScore > 0
                    ? `+${selectedRole.balanceScore}`
                    : selectedRole.balanceScore}
              </Badge>
              <Badge tone="neutral">Độ khó: {selectedRole.difficulty}/5</Badge>
              <Badge tone="gold">
                {selectedRole.supported ? 'Đã hỗ trợ logic MVP' : 'Tra cứu (Phase 7)'}
              </Badge>
            </div>

            <p className="leading-relaxed text-[#EDE6D8]">{selectedRole.description}</p>

            {selectedRole.abilities.length > 0 ? (
              <div className="rounded-xl border border-[#C9A66B]/15 bg-[#141720] p-3">
                <p className="text-xs font-semibold text-[#C9A66B] mb-1">Kỹ năng kích hoạt</p>
                {selectedRole.abilities.map((ab) => (
                  <p key={ab.id} className="text-xs text-[#D6D9E0]">
                    • <strong>{ab.name}</strong> ({ab.phase}): {ab.description}
                  </p>
                ))}
              </div>
            ) : null}

            {selectedRole.dependencies.length > 0 ? (
              <p className="text-xs text-[#e4c48a]">
                <strong>Phụ thuộc bắt buộc:</strong>{' '}
                {selectedRole.dependencies.map((d) => getRoleName(d)).join(', ')}
              </p>
            ) : null}

            {selectedRole.synergies.length > 0 ? (
              <p className="text-xs text-[#9EA5B3]">
                <strong>Hỗ trợ tốt cùng:</strong>{' '}
                {selectedRole.synergies.map((s) => getRoleName(s)).join(', ')}
              </p>
            ) : null}

            {selectedRole.counters.length > 0 ? (
              <p className="text-xs text-[#9EA5B3]">
                <strong>Khắc chế / Đối đầu:</strong>{' '}
                {selectedRole.counters.map((c) => getRoleName(c)).join(', ')}
              </p>
            ) : null}

            <p className="text-[11px] text-[#7c8392] border-t border-[#C9A66B]/15 pt-2">
              Nguồn: {selectedRole.ruleSource} · Số bản sao mặc định: {selectedRole.quantity}
            </p>
          </div>
        ) : null}
      </Modal>
    </PageShell>
  );
}
