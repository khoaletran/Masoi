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
      width="wide"
      backTo="/"
    >
      <div className="space-y-4">
        <SurfaceCard>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D7972]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên hoặc kỹ năng"
              className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] pl-9 pr-3 text-sm text-[#EDE8DF] placeholder:text-[#7D7972] focus:border-[#C9A66B] focus:outline-none"
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <select
              aria-label="Lọc theo bộ mở rộng"
              value={expansionFilter}
              onChange={(e) => setExpansionFilter(e.target.value as Expansion | 'all')}
              className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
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
              className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
            >
              <option value="all">Tất cả phe</option>
              <option value="villager">Phe Dân làng</option>
              <option value="werewolf">Phe Ma sói</option>
              <option value="third_party">Phe thứ ba</option>
            </select>
          </div>

          <label className="mt-3 flex items-center justify-between text-xs text-[#A6A198] cursor-pointer">
            <span>Chỉ hiện vai đã hỗ trợ logic trong MVP (32)</span>
            <input
              type="checkbox"
              checked={onlySupported}
              onChange={(e) => setOnlySupported(e.target.checked)}
              className="h-4 w-4 accent-[#C9A66B]"
            />
          </label>
        </SurfaceCard>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((role) => {
            const scoreLabel =
              role.balanceScore === null
                ? '—'
                : role.balanceScore > 0
                  ? `+${role.balanceScore}`
                  : String(role.balanceScore);
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role)}
                className="w-full rounded-2xl border border-[#EDE8DF]/8 bg-[#18181A] p-4 text-left transition-colors duration-150 hover:border-[#EDE8DF]/20 hover:bg-[#212124] cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <RoleGlyph roleId={role.id} faction={role.faction} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-display text-base font-medium text-[#EDE8DF]">
                        {role.name}
                      </p>
                      <div className="flex shrink-0 items-center gap-2">
                        {!role.supported ? (
                          <span className="text-[11px] text-[#7D7972]">Tra cứu</span>
                        ) : null}
                        <span className="font-mono-num text-xs text-[#A6A198]">
                          {scoreLabel}
                        </span>
                      </div>
                    </div>
                    <p className="mt-0.5 text-xs text-[#C9A66B]">
                      {role.englishName} · {EXPANSION_LABELS[role.expansion]}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A6A198]">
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
                {selectedRole.supported ? 'Đã hỗ trợ logic MVP' : 'Tra cứu'}
              </Badge>
            </div>

            <p className="leading-relaxed text-[#EDE8DF]">{selectedRole.description}</p>

            {selectedRole.abilities.length > 0 ? (
              <div className="rounded-xl border border-[#EDE8DF]/8 bg-[#141416] p-3">
                <p className="mb-1 text-xs font-medium text-[#C9A66B]">Kỹ năng kích hoạt</p>
                {selectedRole.abilities.map((ab) => (
                  <p key={ab.id} className="text-xs text-[#A6A198]">
                    • <span className="font-medium text-[#EDE8DF]">{ab.name}</span> ({ab.phase}):{' '}
                    {ab.description}
                  </p>
                ))}
              </div>
            ) : null}

            {selectedRole.dependencies.length > 0 ? (
              <p className="text-xs text-[#D8B982]">
                <span className="font-medium">Phụ thuộc bắt buộc:</span>{' '}
                {selectedRole.dependencies.map((d) => getRoleName(d)).join(', ')}
              </p>
            ) : null}

            {selectedRole.synergies.length > 0 ? (
              <p className="text-xs text-[#A6A198]">
                <span className="font-medium text-[#EDE8DF]">Hỗ trợ tốt cùng:</span>{' '}
                {selectedRole.synergies.map((s) => getRoleName(s)).join(', ')}
              </p>
            ) : null}

            {selectedRole.counters.length > 0 ? (
              <p className="text-xs text-[#A6A198]">
                <span className="font-medium text-[#EDE8DF]">Khắc chế / Đối đầu:</span>{' '}
                {selectedRole.counters.map((c) => getRoleName(c)).join(', ')}
              </p>
            ) : null}

            <p className="border-t border-[#EDE8DF]/8 pt-2 text-xs text-[#7D7972]">
              Nguồn: {selectedRole.ruleSource} · Số bản sao mặc định: {selectedRole.quantity}
            </p>
          </div>
        ) : null}
      </Modal>
    </PageShell>
  );
}
