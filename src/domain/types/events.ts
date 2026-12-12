import type { Faction, WinConditionType } from './role';

export type NightRoundType = 'MAIN' | 'REACTION';

export type GamePhase =
  | 'SETUP'
  | 'ROLE_REGISTRATION'
  | 'NIGHT_INTRO'
  | 'NIGHT_BLIND_TURN'
  | 'NIGHT_RESOLUTION'
  | 'DAWN_REVEAL'
  | 'DEATH_REACTION'
  | 'DAY_DISCUSSION'
  | 'DAY_VOTING'
  | 'GAME_OVER';

export type DeathCause =
  | 'WEREWOLF_ATTACK'
  | 'WITCH_POISON'
  | 'HUNTER_SHOT'
  | 'LOVER_HEARTBREAK'
  | 'LYNCH'
  | 'DELAYED_TOUGH_GUY'
  | 'MASON_VIOLATION';

export type GameActionKind =
  | 'DECOY_SUSPECT'
  | 'WOLF_VOTE'
  | 'WOLF_SKIP'
  | 'SEER_INSPECT'
  | 'AURA_SEER_INSPECT'
  | 'PI_INSPECT'
  | 'SORCERESS_INSPECT'
  | 'BODYGUARD_PROTECT'
  | 'PRIEST_BLESS'
  | 'WITCH_ACTION'
  | 'CUPID_LINK'
  | 'DOPPELGANGER_MARK'
  | 'CULT_RECRUIT'
  | 'HOODLUM_MARK'
  | 'SPELLCASTER_SILENCE'
  | 'OLD_HAG_BANISH'
  | 'TROUBLEMAKER_STIR'
  | 'HUNTER_SHOOT'
  | 'HUNTER_SKIP'
  | 'DRUNK_REVEAL_ACK'
  | 'NOOP_ACK';

export interface GameAction {
  id: string;
  playerId: string;
  nightNumber: number;
  roundType: NightRoundType | 'DEATH_REACTION';
  kind: GameActionKind;
  targetIds: string[];
  healVictimId?: string | null;
  poisonTargetId?: string | null;
  skip?: boolean;
  timestamp: number;
}

export interface WinWinner {
  faction: Faction | 'solo';
  playerIds: string[];
  winCondition: WinConditionType;
  title: string;
  reason: string;
}

export interface GameResult {
  endedAtNightOrDay: string;
  winners: WinWinner[];
  summary: string;
}

export type GameEvent =
  | { id: string; nightOrDay: string; type: 'GAME_STARTED'; timestamp: number }
  | { id: string; nightOrDay: string; type: 'NIGHT_STARTED'; nightNumber: number; timestamp: number }
  | { id: string; nightOrDay: string; type: 'ACTION_SUBMITTED'; action: GameAction; timestamp: number }
  | {
      id: string;
      nightOrDay: string;
      type: 'WOLF_VOTE_RESOLVED';
      nightNumber: number;
      targetIds: string[];
      wasTie: boolean;
      skipped: boolean;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'PLAYER_ATTACKED';
      playerId: string;
      source: DeathCause;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'PLAYER_PROTECTED';
      playerId: string;
      byRoleId: string;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'PLAYER_DIED';
      playerId: string;
      cause: DeathCause;
      revealedRoleId: string | null;
      revealedFaction: Faction | null;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'ROLE_CHANGED';
      playerId: string;
      fromRoleId: string;
      toRoleId: string;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'FACTION_CHANGED';
      playerId: string;
      fromFaction: Faction;
      toFaction: Faction;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'INVESTIGATION_RESULT';
      actorId: string;
      roleId: string;
      targetIds: string[];
      outcomeLabel: string;
      isPositive: boolean;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'PRINCE_IMMUNITY_TRIGGERED';
      playerId: string;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'DAY_STARTED';
      dayNumber: number;
      deadPlayerIds: string[];
      silencedPlayerIds: string[];
      banishedPlayerIds: string[];
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'VOTE_RESOLVED';
      dayNumber: number;
      lynchedPlayerId: string | null;
      isTie: boolean;
      counts: Record<string, number>;
      timestamp: number;
    }
  | {
      id: string;
      nightOrDay: string;
      type: 'GAME_ENDED';
      result: GameResult;
      timestamp: number;
    };

export interface PublicEventEntry {
  id: string;
  nightOrDay: string;
  type: string;
  message: string;
  highlightedPlayerIds: string[];
  timestamp: number;
}
