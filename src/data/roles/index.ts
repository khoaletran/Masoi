import type { CardInventory, Expansion, RoleDefinition } from '@/domain/types';
import { EXPANSION_ROLES } from './expansions';
import { SWITCHING_ROLES } from './switching';
import { THIRD_PARTY_ROLES } from './thirdParty';
import { VILLAGER_ROLES } from './villagers';
import { WEREWOLF_ROLES } from './werewolves';

export const ALL_ROLES: RoleDefinition[] = [
  ...VILLAGER_ROLES,
  ...WEREWOLF_ROLES,
  ...SWITCHING_ROLES,
  ...THIRD_PARTY_ROLES,
  ...EXPANSION_ROLES,
];

export const ROLE_MAP: Record<string, RoleDefinition> = Object.fromEntries(
  ALL_ROLES.map((role) => [role.id, role]),
);

export const SUPPORTED_ROLES: RoleDefinition[] = ALL_ROLES.filter((role) => role.supported);

export function getRoleById(id: string): RoleDefinition | undefined {
  return ROLE_MAP[id];
}

export function getRoleName(id: string): string {
  return ROLE_MAP[id]?.name ?? id;
}

// Baseline 92-card physical box allocation editable by players in Settings.
export const DEFAULT_CARD_INVENTORY: CardInventory = Object.fromEntries(
  ALL_ROLES.map((role) => [role.id, role.quantity]),
);

export const EXPANSION_LABELS: Record<Expansion, string> = {
  base_villager: 'Cơ bản – Dân làng',
  base_werewolf: 'Cơ bản – Ma sói',
  base_switching: 'Cơ bản – Đổi phe',
  base_third_party: 'Cơ bản – Phe thứ ba',
  wolf_pack: 'Wolf Pack',
  hunting_party: 'Hunting Party',
  urban_legends: 'Urban Legends',
  night_terrors: 'Night Terrors',
  classic_movie_monster: 'Classic Movie Monster',
};

export const BASE_EXPANSIONS: Expansion[] = [
  'base_villager',
  'base_werewolf',
  'base_switching',
  'base_third_party',
];
