export type Expansion =
  | 'base_villager'
  | 'base_werewolf'
  | 'base_switching'
  | 'base_third_party'
  | 'wolf_pack'
  | 'hunting_party'
  | 'urban_legends'
  | 'night_terrors'
  | 'classic_movie_monster';

export type Faction = 'villager' | 'werewolf' | 'third_party' | 'lovers';

export type RecognitionGroup = 'none' | 'wolf_pack' | 'masons';

export type AbilityType =
  | 'ATTACK'
  | 'PROTECT'
  | 'INVESTIGATE'
  | 'HEAL'
  | 'POISON'
  | 'LINK'
  | 'COPY_ROLE'
  | 'CHANGE_FACTION'
  | 'BLOCK_ABILITY'
  | 'MODIFY_VOTE'
  | 'SILENCE'
  | 'DELAY_DEATH'
  | 'DEATH_TRIGGER'
  | 'RECRUIT'
  | 'EXTRA_ATTACK'
  | 'CUSTOM';

export type WinConditionType =
  | 'ELIMINATE_WOLVES'
  | 'WOLF_CONTROL'
  | 'LAST_SURVIVOR'
  | 'TARGETS_DEAD'
  | 'CULT_CONTROL'
  | 'PERSONAL_DEATH'
  | 'LOVERS_LAST_STANDING'
  | 'CUSTOM';

export type ActionPhase =
  | 'NONE'
  | 'FIRST_NIGHT'
  | 'EACH_NIGHT'
  | 'REACTION_NIGHT'
  | 'ON_DEATH'
  | 'DAY_VOTE'
  | 'PASSIVE';

export type TargetRule =
  | 'none'
  | 'single_other_alive'
  | 'single_any_alive'
  | 'two_any_alive'
  | 'two_other_alive'
  | 'confirm_only'
  | 'witch_dual';

export interface AbilityDefinition {
  id: string;
  name: string;
  type: AbilityType;
  phase: ActionPhase;
  priority: number;
  targetRule: TargetRule;
  maxUses: number | null;
  allowRepeatTarget: boolean;
  allowSelfTarget: boolean;
  description: string;
}

export interface WinConditionDefinition {
  type: WinConditionType;
  description: string;
}

export interface NarrationDefinition {
  promptTitle: string;
  promptInstruction: string;
  dawnCallout?: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  englishName: string;
  expansion: Expansion;
  faction: Faction;
  balanceScore: number | null;
  quantity: number;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  abilities: AbilityDefinition[];
  winConditions: WinConditionDefinition[];
  dependencies: string[];
  conflicts: string[];
  synergies: string[];
  counters: string[];
  narration: NarrationDefinition;
  supported: boolean;
  ruleSource: string;
  seerPerceivedAsWolf: boolean;
  recognitionGroup: RecognitionGroup;
  canParticipateInWolfAttack: boolean;
}

export type CardInventory = Record<string, number>;
