import { SUPPORTED_ROLES, getRoleById } from '@/data/roles';
import { buildImmediateActionOutcome } from '@/domain/abilities';
import { buildBlindTurnPrompt, planNightRounds } from '@/domain/blind-turn';
import { processDeathQueue, type DeathQueueEntry } from '@/domain/events';
import { SeededRandom } from '@/domain/prng/seededRandom';
import type {
  DeckAllocation,
  GameAction,
  GameActionKind,
  GameConfig,
  GameState,
  PlayerRuntimeState,
  PrivateTurnOutcome,
} from '@/domain/types';
import { evaluateWinConditions } from '@/domain/victory';
import {
  resolveDayVotes,
  resolveQuickDayLynch,
  resolveWolfVotes,
} from '@/domain/voting';
import { projectPublicEvents } from './publicEventFilter';

function cloneState(state: GameState): GameState {
  return structuredClone(state);
}

function refreshPublicLog(state: GameState): GameState {
  state.publicLog = projectPublicEvents(
    state.eventLog,
    state.players,
    state.config.revealRoleOnDeath,
  );
  return state;
}

function makePlayerFromRole(
  setup: GameConfig['players'][number],
  roleId: string,
): PlayerRuntimeState {
  const roleDef = getRoleById(roleId);
  if (!roleDef) {
    throw new Error(`Không tìm thấy vai trò ${roleId}`);
  }
  return {
    id: setup.id,
    name: setup.name,
    seatIndex: setup.seatIndex,
    originalRoleId: roleDef.id,
    currentRoleId: roleDef.id,
    actualFaction: roleDef.faction,
    seerPerceivedAsWolf: roleDef.seerPerceivedAsWolf,
    recognitionGroup: roleDef.recognitionGroup,
    canParticipateInWolfAttack: roleDef.canParticipateInWolfAttack,
    winConditions: roleDef.winConditions.map((w) => w.type),
    alive: true,
    diedAt: null,
    deathCause: null,
    abilityUses: {},
    lastProtectedTargetId: null,
    lastSilencedTargetId: null,
    priestShieldActive: false,
    princeImmunityUsed: false,
    loverPartnerId: null,
    doppelgangerTargetId: null,
    hoodlumTargetIds: [],
    inCult: roleDef.id === 'cult_leader',
    silencedForDay: null,
    banishedForDay: null,
    delayedDeathOnNight: null,
    cursedPendingWolfOnNight: null,
    drunkActualRoleId: null,
    drunkRevealed: false,
  };
}

export function createInitialGameState(
  sessionId: string,
  config: GameConfig,
  publicDeck: DeckAllocation,
  now: number = Date.now(),
): GameState {
  const rng = new SeededRandom(config.seed);
  const players = [...config.players]
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((setup) => makePlayerFromRole(setup, 'villager'));

  // Pick deterministic spare role if Drunk is in the public deck
  let drunkSpareRoleId: string | null = null;
  if ((publicDeck['drunk'] ?? 0) > 0) {
    const sparePool = SUPPORTED_ROLES.filter(
      (r) => r.id !== 'drunk' && r.id !== 'mason' && (publicDeck[r.id] ?? 0) === 0,
    );
    drunkSpareRoleId =
      rng.pick(sparePool.length > 0 ? sparePool : SUPPORTED_ROLES.filter((r) => r.id !== 'drunk'))
        ?.id ?? 'villager';
  }

  const state: GameState = {
    sessionId,
    createdAt: now,
    updatedAt: now,
    config: structuredClone(config),
    publicDeck: { ...publicDeck },
    phase: 'ROLE_REGISTRATION',
    nightNumber: 0,
    dayNumber: 0,
    prngState: rng.getState(),
    players,
    registration: {
      currentPlayerIndex: 0,
      assignedRoles: {},
      mismatchDetected: false,
      attemptCount: 1,
    },
    plannedNightRounds: planNightRounds(publicDeck),
    currentRoundIndex: 0,
    nightRoundState: null,
    pendingWolfVictims: [],
    wolfAttackBlockedUntilNight: 0,
    wolfKillSlotsNextNight: 1,
    troublemakerTriggeredForDay: null,
    drunkSpareRoleId,
    pendingDeathReactions: [],
    currentReactionIndex: 0,
    dawnDeadPlayerIds: [],
    dayVoting: null,
    eventLog: [
      {
        id: `start_${sessionId}`,
        nightOrDay: 'Khởi tạo',
        type: 'GAME_STARTED',
        timestamp: now,
      },
    ],
    publicLog: [],
    lastTurnOutcome: null,
    result: null,
    requiresRecoveryCurtain: false,
  };

  return refreshPublicLog(state);
}

export function registerPlayerSecretRole(
  state: GameState,
  playerId: string,
  roleId: string,
  now: number = Date.now(),
): GameState {
  const next = cloneState(state);
  if (next.phase !== 'ROLE_REGISTRATION') {
    throw new Error('Không thể nhập vai trò ngoài giai đoạn đăng ký bài.');
  }

  next.registration.assignedRoles[playerId] = roleId;
  next.registration.currentPlayerIndex += 1;
  next.updatedAt = now;

  return next;
}

export interface DeckVerificationResult {
  matched: boolean;
  state: GameState;
}

export function verifyAndFinalizeRegistration(
  state: GameState,
  now: number = Date.now(),
): DeckVerificationResult {
  const next = cloneState(state);
  const actualCounts: DeckAllocation = {};
  for (const roleId of Object.values(next.registration.assignedRoles)) {
    actualCounts[roleId] = (actualCounts[roleId] ?? 0) + 1;
  }

  // Compare strictly against publicDeck without leaking who made an error
  const allRoleKeys = new Set([
    ...Object.keys(next.publicDeck),
    ...Object.keys(actualCounts),
  ]);

  let matched = next.players.every((p) => Boolean(next.registration.assignedRoles[p.id]));
  if (matched) {
    for (const key of allRoleKeys) {
      if ((next.publicDeck[key] ?? 0) !== (actualCounts[key] ?? 0)) {
        matched = false;
        break;
      }
    }
  }

  if (!matched) {
    next.registration = {
      currentPlayerIndex: 0,
      assignedRoles: {},
      mismatchDetected: true,
      attemptCount: next.registration.attemptCount + 1,
    };
    next.updatedAt = now;
    return { matched: false, state: next };
  }

  // Materialize actual player runtime states from verified secret roles
  next.players = next.players.map((setupPlayer) => {
    const roleId = next.registration.assignedRoles[setupPlayer.id] ?? 'villager';
    const player = makePlayerFromRole(
      { id: setupPlayer.id, name: setupPlayer.name, seatIndex: setupPlayer.seatIndex },
      roleId,
    );
    if (roleId === 'drunk' && next.drunkSpareRoleId) {
      const spareDef = getRoleById(next.drunkSpareRoleId);
      player.drunkActualRoleId = next.drunkSpareRoleId;
      // Drunk is seen by Seer as actual role per official rulebook
      player.seerPerceivedAsWolf = spareDef?.seerPerceivedAsWolf ?? false;
    }
    return player;
  });

  next.registration.mismatchDetected = false;
  next.phase = 'NIGHT_INTRO';
  next.nightNumber = 1;
  next.updatedAt = now;
  return { matched: true, state: refreshPublicLog(next) };
}

export function assignRolesDirectlyForEngine(
  state: GameState,
  assignments: Record<string, string>,
  now: number = Date.now(),
): GameState {
  let current = cloneState(state);
  for (const player of current.players) {
    const roleId = assignments[player.id];
    if (!roleId) {
      throw new Error(`Thiếu vai trò cho người chơi ${player.id}`);
    }
    current = registerPlayerSecretRole(current, player.id, roleId, now);
  }
  const verified = verifyAndFinalizeRegistration(current, now);
  if (!verified.matched) {
    throw new Error('Phân bổ vai trò trực tiếp không khớp với bộ bài công khai.');
  }
  return verified.state;
}

export function startNightPhase(state: GameState, now: number = Date.now()): GameState {
  const next = cloneState(state);
  const rng = SeededRandom.fromState(next.prngState);

  if (next.phase !== 'NIGHT_INTRO') {
    next.nightNumber += 1;
  }
  const night = next.nightNumber;

  // Apply Night-start scheduled transformations (Cursed conversion, Drunk Night 3 reveal)
  for (const player of next.players) {
    if (!player.alive) continue;

    if (player.cursedPendingWolfOnNight === night && player.currentRoleId === 'cursed') {
      const werewolfDef = getRoleById('werewolf')!;
      const prevFaction = player.actualFaction;
      player.currentRoleId = 'werewolf';
      player.actualFaction = 'werewolf';
      player.seerPerceivedAsWolf = true;
      player.recognitionGroup = 'wolf_pack';
      player.canParticipateInWolfAttack = true;
      player.winConditions = werewolfDef.winConditions.map((w) => w.type);
      player.cursedPendingWolfOnNight = null;

      next.eventLog.push({
        id: `cursed_role_${night}_${player.id}`,
        nightOrDay: `Đêm ${night}`,
        type: 'ROLE_CHANGED',
        playerId: player.id,
        fromRoleId: 'cursed',
        toRoleId: 'werewolf',
        timestamp: now,
      });
      if (prevFaction !== 'werewolf') {
        next.eventLog.push({
          id: `cursed_fac_${night}_${player.id}`,
          nightOrDay: `Đêm ${night}`,
          type: 'FACTION_CHANGED',
          playerId: player.id,
          fromFaction: prevFaction,
          toFaction: 'werewolf',
          timestamp: now,
        });
      }
    }

    if (
      night >= 3 &&
      player.originalRoleId === 'drunk' &&
      player.currentRoleId === 'drunk' &&
      !player.drunkRevealed
    ) {
      const targetRoleId = player.drunkActualRoleId ?? 'villager';
      const targetDef = getRoleById(targetRoleId);
      if (targetDef) {
        const prevFaction = player.actualFaction;
        player.currentRoleId = targetDef.id;
        player.actualFaction = targetDef.faction;
        player.seerPerceivedAsWolf = targetDef.seerPerceivedAsWolf;
        player.recognitionGroup = targetDef.recognitionGroup;
        player.canParticipateInWolfAttack = targetDef.canParticipateInWolfAttack;
        player.winConditions = targetDef.winConditions.map((w) => w.type);
        player.drunkRevealed = true;

        next.eventLog.push({
          id: `drunk_role_${night}_${player.id}`,
          nightOrDay: `Đêm ${night}`,
          type: 'ROLE_CHANGED',
          playerId: player.id,
          fromRoleId: 'drunk',
          toRoleId: targetDef.id,
          timestamp: now,
        });
        if (prevFaction !== targetDef.faction) {
          next.eventLog.push({
            id: `drunk_fac_${night}_${player.id}`,
            nightOrDay: `Đêm ${night}`,
            type: 'FACTION_CHANGED',
            playerId: player.id,
            fromFaction: prevFaction,
            toFaction: targetDef.faction,
            timestamp: now,
          });
        }
      }
    }
  }

  next.plannedNightRounds = planNightRounds(next.publicDeck);
  next.currentRoundIndex = 0;
  next.pendingWolfVictims = [];
  next.dawnDeadPlayerIds = [];
  next.dayVoting = null;
  next.lastTurnOutcome = null;

  const aliveOrder = rng.shuffle(next.players.filter((p) => p.alive).map((p) => p.id));
  next.nightRoundState = {
    roundType: next.plannedNightRounds[0] ?? 'MAIN',
    turnOrder: aliveOrder,
    currentTurnIndex: 0,
    submittedPlayerIds: [],
    actions: {},
  };

  next.prngState = rng.getState();
  next.phase = 'NIGHT_BLIND_TURN';
  next.updatedAt = now;

  next.eventLog.push({
    id: `night_start_${night}`,
    nightOrDay: `Đêm ${night}`,
    type: 'NIGHT_STARTED',
    nightNumber: night,
    timestamp: now,
  });

  return refreshPublicLog(next);
}

export interface SubmitBlindActionInput {
  playerId: string;
  targetIds?: string[];
  healVictimId?: string | null;
  poisonTargetId?: string | null;
  skip?: boolean;
}

export function submitBlindTurnAction(
  state: GameState,
  input: SubmitBlindActionInput,
  now: number = Date.now(),
): { state: GameState; outcome: PrivateTurnOutcome } {
  const next = cloneState(state);
  if (next.phase !== 'NIGHT_BLIND_TURN' || !next.nightRoundState) {
    throw new Error('Không đang trong vòng thao tác ban đêm.');
  }

  const roundState = next.nightRoundState;
  const expectedPlayerId = roundState.turnOrder[roundState.currentTurnIndex];
  if (expectedPlayerId !== input.playerId) {
    throw new Error(`Chưa tới lượt của người chơi ${input.playerId}.`);
  }

  // Idempotent guard: prevent duplicate execution for the same player in the same night round
  if (roundState.submittedPlayerIds.includes(input.playerId)) {
    const existingOutcome =
      next.lastTurnOutcome?.playerId === input.playerId
        ? next.lastTurnOutcome
        : {
            playerId: input.playerId,
            heading: 'Đã ghi nhận trước đó',
            summary: 'Hành động trong lượt này đã được lưu.',
            details: [],
          };
    return { state: next, outcome: existingOutcome };
  }

  const actor = next.players.find((p) => p.id === input.playerId);
  if (!actor || !actor.alive) {
    throw new Error('Người chơi không hợp lệ hoặc đã rời trận.');
  }

  const prompt = buildBlindTurnPrompt(next, actor.id, roundState.roundType);
  let kind: GameActionKind = 'DECOY_SUSPECT';
  const targetIds = [...(input.targetIds ?? [])];

  if (!prompt.isDecoy) {
    if (roundState.roundType === 'REACTION' && actor.currentRoleId === 'witch') {
      kind = 'WITCH_ACTION';
    } else if (actor.canParticipateInWolfAttack) {
      kind = input.skip ? 'WOLF_SKIP' : 'WOLF_VOTE';
    } else {
      switch (actor.currentRoleId) {
        case 'seer':
          kind = 'SEER_INSPECT';
          break;
        case 'aura_seer':
          kind = 'AURA_SEER_INSPECT';
          break;
        case 'pi':
          kind = 'PI_INSPECT';
          break;
        case 'sorceress':
          kind = 'SORCERESS_INSPECT';
          break;
        case 'bodyguard':
          kind = 'BODYGUARD_PROTECT';
          break;
        case 'priest':
          kind = 'PRIEST_BLESS';
          break;
        case 'cupid':
          kind = 'CUPID_LINK';
          break;
        case 'doppelganger':
          kind = 'DOPPELGANGER_MARK';
          break;
        case 'cult_leader':
          kind = 'CULT_RECRUIT';
          break;
        case 'hoodlum':
          kind = 'HOODLUM_MARK';
          break;
        case 'spellcaster':
          kind = 'SPELLCASTER_SILENCE';
          break;
        case 'old_hag':
          kind = 'OLD_HAG_BANISH';
          break;
        case 'troublemaker':
          kind = 'TROUBLEMAKER_STIR';
          break;
        default:
          kind = 'DECOY_SUSPECT';
      }
    }
  }

  // Enforce one-time / non-repeat constraints and increment usage counters
  let healVictimId: string | null = input.healVictimId ?? null;
  let poisonTargetId: string | null = input.poisonTargetId ?? null;

  if (kind === 'WITCH_ACTION') {
    const healUsed = actor.abilityUses['witch_heal'] ?? 0;
    const poisonUsed = actor.abilityUses['witch_poison'] ?? 0;
    if (healVictimId && (healUsed >= 1 || !next.pendingWolfVictims.includes(healVictimId))) {
      healVictimId = null;
    }
    if (poisonTargetId && poisonUsed >= 1) {
      poisonTargetId = null;
    }
    if (healVictimId) {
      actor.abilityUses['witch_heal'] = healUsed + 1;
    }
    if (poisonTargetId) {
      actor.abilityUses['witch_poison'] = poisonUsed + 1;
    }
  } else if (kind === 'PI_INSPECT' && !input.skip && targetIds.length > 0) {
    const used = actor.abilityUses['pi_investigate'] ?? 0;
    if (used >= 1) {
      targetIds.length = 0;
    } else {
      actor.abilityUses['pi_investigate'] = used + 1;
    }
  } else if (kind === 'PRIEST_BLESS' && !input.skip && targetIds.length > 0) {
    const used = actor.abilityUses['priest_bless'] ?? 0;
    if (used >= 1 || targetIds[0] === actor.id) {
      targetIds.length = 0;
    } else {
      actor.abilityUses['priest_bless'] = used + 1;
    }
  } else if (kind === 'TROUBLEMAKER_STIR' && !input.skip) {
    const used = actor.abilityUses['troublemaker_stir'] ?? 0;
    if (used < 1 && targetIds.includes('STIR_TROUBLE')) {
      actor.abilityUses['troublemaker_stir'] = used + 1;
    }
  } else if (kind === 'CUPID_LINK') {
    const used = actor.abilityUses['cupid_link'] ?? 0;
    if (used < 1 && targetIds.length === 2) {
      actor.abilityUses['cupid_link'] = used + 1;
    }
  } else if (kind === 'DOPPELGANGER_MARK') {
    const used = actor.abilityUses['doppelganger_copy'] ?? 0;
    if (used < 1 && targetIds.length === 1) {
      actor.abilityUses['doppelganger_copy'] = used + 1;
    }
  } else if (kind === 'HOODLUM_MARK') {
    const used = actor.abilityUses['hoodlum_targets'] ?? 0;
    if (used < 1 && targetIds.length === 2) {
      actor.abilityUses['hoodlum_targets'] = used + 1;
    }
  }

  const action: GameAction = {
    id: `act_${next.nightNumber}_${roundState.roundType}_${actor.id}`,
    playerId: actor.id,
    nightNumber: next.nightNumber,
    roundType: roundState.roundType,
    kind,
    targetIds,
    healVictimId,
    poisonTargetId,
    skip: input.skip,
    timestamp: now,
  };

  roundState.submittedPlayerIds.push(actor.id);
  roundState.actions[actor.id] = action;

  next.eventLog.push({
    id: `ev_${action.id}`,
    nightOrDay: `Đêm ${next.nightNumber}`,
    type: 'ACTION_SUBMITTED',
    action,
    timestamp: now,
  });

  // Immediate first-night links so lover notices appear cleanly
  if (kind === 'CUPID_LINK' && targetIds.length === 2) {
    const [aId, bId] = targetIds;
    const pA = next.players.find((p) => p.id === aId);
    const pB = next.players.find((p) => p.id === bId);
    if (pA && pB && pA.id !== pB.id) {
      pA.loverPartnerId = pB.id;
      pB.loverPartnerId = pA.id;
      if (pA.actualFaction !== pB.actualFaction) {
        pA.winConditions = [...new Set([...pA.winConditions, 'LOVERS_LAST_STANDING' as const])];
        pB.winConditions = [...new Set([...pB.winConditions, 'LOVERS_LAST_STANDING' as const])];
      }
    }
  }

  const { outcome, investigationEvent } = buildImmediateActionOutcome(
    actor,
    action,
    next.players,
  );
  if (investigationEvent) {
    next.eventLog.push(investigationEvent);
  }

  next.lastTurnOutcome = outcome;
  next.updatedAt = now;
  return { state: refreshPublicLog(next), outcome };
}

function finalizeMainRoundBeforeReaction(state: GameState, now: number): void {
  const rng = SeededRandom.fromState(state.prngState);
  const night = state.nightNumber;
  const roundState = state.nightRoundState!;

  const isFirstNightBlocked =
    night === 1 && state.config.firstNightRule === 'no_wolf_kill';
  const isDiseasedBlocked = state.wolfAttackBlockedUntilNight >= night;

  if (isFirstNightBlocked || isDiseasedBlocked) {
    state.pendingWolfVictims = [];
  } else {
    const wolfActions = Object.values(roundState.actions).filter(
      (a) => a.kind === 'WOLF_VOTE' || a.kind === 'WOLF_SKIP',
    );
    const killSlots = state.wolfKillSlotsNextNight;
    const resolution = resolveWolfVotes(
      wolfActions,
      state.players,
      state.config,
      rng,
      killSlots,
    );
    state.pendingWolfVictims = resolution.targetIds;
    state.eventLog.push({
      id: `wolf_res_${night}`,
      nightOrDay: `Đêm ${night}`,
      type: 'WOLF_VOTE_RESOLVED',
      nightNumber: night,
      targetIds: resolution.targetIds,
      wasTie: resolution.wasTie,
      skipped: resolution.skipped,
      timestamp: now,
    });
  }

  // Consume Wolf Cub rage slot after resolving this night's wolf voting
  state.wolfKillSlotsNextNight = 1;
  state.prngState = rng.getState();
}

function resolveFullNight(
  state: GameState,
  mainActions: readonly GameAction[],
  reactionActions: readonly GameAction[],
  now: number,
): void {
  const night = state.nightNumber;
  const nightLabel = `Đêm ${night}`;
  const upcomingDay = night;

  // Reset single-day status effects from prior day
  for (const player of state.players) {
    if (player.silencedForDay !== null && player.silencedForDay < upcomingDay) {
      player.silencedForDay = null;
    }
    if (player.banishedForDay !== null && player.banishedForDay < upcomingDay) {
      player.banishedForDay = null;
    }
  }

  // 1. Protections & Pre-Action Modifiers
  const bodyguardProtected = new Set<string>();
  const healedTargets = new Set<string>();
  const poisonTargets = new Set<string>();

  for (const action of mainActions) {
    const actor = state.players.find((p) => p.id === action.playerId);
    if (!actor || !actor.alive) continue;

    switch (action.kind) {
      case 'BODYGUARD_PROTECT': {
        const targetId = action.targetIds[0];
        if (targetId && targetId !== actor.id && targetId !== actor.lastProtectedTargetId) {
          bodyguardProtected.add(targetId);
          actor.lastProtectedTargetId = targetId;
          state.eventLog.push({
            id: `prot_bg_${night}_${targetId}`,
            nightOrDay: nightLabel,
            type: 'PLAYER_PROTECTED',
            playerId: targetId,
            byRoleId: 'bodyguard',
            timestamp: now,
          });
        }
        break;
      }

      case 'PRIEST_BLESS': {
        const targetId = action.targetIds[0];
        const target = state.players.find((p) => p.id === targetId && p.alive);
        if (target && target.id !== actor.id && !action.skip) {
          target.priestShieldActive = true;
          state.eventLog.push({
            id: `prot_pr_${night}_${target.id}`,
            nightOrDay: nightLabel,
            type: 'PLAYER_PROTECTED',
            playerId: target.id,
            byRoleId: 'priest',
            timestamp: now,
          });
        }
        break;
      }

      case 'SPELLCASTER_SILENCE': {
        const targetId = action.targetIds[0];
        const target = state.players.find((p) => p.id === targetId && p.alive);
        if (target && !action.skip && target.id !== actor.lastSilencedTargetId) {
          target.silencedForDay = upcomingDay;
          actor.lastSilencedTargetId = target.id;
        }
        break;
      }

      case 'OLD_HAG_BANISH': {
        const targetId = action.targetIds[0];
        const target = state.players.find((p) => p.id === targetId && p.alive);
        if (target && !action.skip && target.id !== actor.id) {
          target.banishedForDay = upcomingDay;
        }
        break;
      }

      case 'TROUBLEMAKER_STIR': {
        if (!action.skip && action.targetIds.includes('STIR_TROUBLE')) {
          state.troublemakerTriggeredForDay = upcomingDay;
        }
        break;
      }

      case 'DOPPELGANGER_MARK': {
        const targetId = action.targetIds[0];
        if (targetId && targetId !== actor.id) {
          actor.doppelgangerTargetId = targetId;
        }
        break;
      }

      case 'HOODLUM_MARK': {
        if (action.targetIds.length === 2) {
          actor.hoodlumTargetIds = [...action.targetIds];
        }
        break;
      }

      case 'CULT_RECRUIT': {
        const targetId = action.targetIds[0];
        const target = state.players.find((p) => p.id === targetId && p.alive);
        if (target && target.id !== actor.id) {
          target.inCult = true;
        }
        break;
      }
    }
  }

  // 2. Reaction Round (Witch)
  for (const action of reactionActions) {
    if (action.kind === 'WITCH_ACTION') {
      if (action.healVictimId) {
        healedTargets.add(action.healVictimId);
      }
      if (action.poisonTargetId) {
        poisonTargets.add(action.poisonTargetId);
      }
    }
  }

  // 3. Gather Deaths: Delayed Tough Guy deaths + Wolf Attacks + Witch Poison
  const deathsToProcess: DeathQueueEntry[] = [];

  for (const player of state.players) {
    if (player.alive && player.delayedDeathOnNight === night) {
      deathsToProcess.push({ playerId: player.id, cause: 'DELAYED_TOUGH_GUY' });
      player.delayedDeathOnNight = null;
    }
  }

  for (const victimId of state.pendingWolfVictims) {
    const victim = state.players.find((p) => p.id === victimId && p.alive);
    if (!victim) continue;

    state.eventLog.push({
      id: `atk_wolf_${night}_${victim.id}`,
      nightOrDay: nightLabel,
      type: 'PLAYER_ATTACKED',
      playerId: victim.id,
      source: 'WEREWOLF_ATTACK',
      timestamp: now,
    });

    if (healedTargets.has(victim.id) || bodyguardProtected.has(victim.id)) {
      continue;
    }
    if (victim.priestShieldActive) {
      victim.priestShieldActive = false;
      continue;
    }
    if (victim.currentRoleId === 'cursed') {
      // Cursed survives the bite and turns into a Werewolf next night
      victim.cursedPendingWolfOnNight = night + 1;
      continue;
    }
    if (victim.currentRoleId === 'tough_guy' && victim.delayedDeathOnNight === null) {
      // Tough Guy dies on the following night
      victim.delayedDeathOnNight = night + 1;
      continue;
    }

    deathsToProcess.push({ playerId: victim.id, cause: 'WEREWOLF_ATTACK' });
  }

  for (const poisonTargetId of poisonTargets) {
    const victim = state.players.find((p) => p.id === poisonTargetId && p.alive);
    if (!victim) continue;

    state.eventLog.push({
      id: `atk_poison_${night}_${victim.id}`,
      nightOrDay: nightLabel,
      type: 'PLAYER_ATTACKED',
      playerId: victim.id,
      source: 'WITCH_POISON',
      timestamp: now,
    });

    // Priest shield blocks next kill by any means; Bodyguard only blocks wolf attacks
    if (victim.priestShieldActive) {
      victim.priestShieldActive = false;
      continue;
    }

    deathsToProcess.push({ playerId: victim.id, cause: 'WITCH_POISON' });
  }

  const { newlyDeadIds } = processDeathQueue(state, deathsToProcess, nightLabel, now);
  state.dawnDeadPlayerIds = newlyDeadIds;
  state.dayNumber = upcomingDay;

  const silencedIds = state.players
    .filter((p) => p.alive && p.silencedForDay === upcomingDay)
    .map((p) => p.id);
  const banishedIds = state.players
    .filter((p) => p.alive && p.banishedForDay === upcomingDay)
    .map((p) => p.id);

  state.eventLog.push({
    id: `day_start_${upcomingDay}`,
    nightOrDay: `Ngày ${upcomingDay}`,
    type: 'DAY_STARTED',
    dayNumber: upcomingDay,
    deadPlayerIds: newlyDeadIds,
    silencedPlayerIds: silencedIds,
    banishedPlayerIds: banishedIds,
    timestamp: now,
  });
}

// Stored per-night Main round actions temporarily on eventLog when advancing to Reaction round
function getMainRoundActionsForNight(state: GameState): GameAction[] {
  const actions: GameAction[] = [];
  for (const ev of state.eventLog) {
    if (
      ev.type === 'ACTION_SUBMITTED' &&
      ev.action.nightNumber === state.nightNumber &&
      ev.action.roundType === 'MAIN'
    ) {
      actions.push(ev.action);
    }
  }
  return actions;
}

export function advanceBlindTurn(state: GameState, now: number = Date.now()): GameState {
  const next = cloneState(state);
  if (next.phase !== 'NIGHT_BLIND_TURN' || !next.nightRoundState) {
    return next;
  }

  const roundState = next.nightRoundState;
  next.lastTurnOutcome = null;

  // More players in current round?
  if (roundState.currentTurnIndex + 1 < roundState.turnOrder.length) {
    roundState.currentTurnIndex += 1;
    next.updatedAt = now;
    return next;
  }

  // Current round finished!
  if (roundState.roundType === 'MAIN') {
    finalizeMainRoundBeforeReaction(next, now);
  }

  // Advance to next planned round (e.g., REACTION if Witch is in public deck)
  if (next.currentRoundIndex + 1 < next.plannedNightRounds.length) {
    const rng = SeededRandom.fromState(next.prngState);
    next.currentRoundIndex += 1;
    const nextRoundType = next.plannedNightRounds[next.currentRoundIndex]!;
    const aliveOrder = rng.shuffle(next.players.filter((p) => p.alive).map((p) => p.id));
    next.prngState = rng.getState();
    next.nightRoundState = {
      roundType: nextRoundType,
      turnOrder: aliveOrder,
      currentTurnIndex: 0,
      submittedPlayerIds: [],
      actions: {},
    };
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // All planned night rounds finished -> Resolve Full Night
  const mainActions = getMainRoundActionsForNight(next);
  const reactionActions =
    roundState.roundType === 'REACTION' ? Object.values(roundState.actions) : [];

  resolveFullNight(next, mainActions, reactionActions, now);
  next.nightRoundState = null;

  // Check if mandatory death reactions (Hunter) or direct Dawn / Win check
  next.phase = 'DAWN_REVEAL';
  next.updatedAt = now;
  return refreshPublicLog(next);
}

export function continueFromDawn(state: GameState, now: number = Date.now()): GameState {
  const next = cloneState(state);
  if (next.phase !== 'DAWN_REVEAL') {
    return next;
  }

  const pendingIndex = next.pendingDeathReactions.findIndex((r) => !r.completed);
  if (pendingIndex >= 0) {
    next.currentReactionIndex = pendingIndex;
    next.phase = 'DEATH_REACTION';
    next.updatedAt = now;
    return next;
  }

  const winResult = evaluateWinConditions(next, `Ngày ${next.dayNumber}`);
  if (winResult) {
    next.result = winResult;
    next.phase = 'GAME_OVER';
    next.eventLog.push({
      id: `game_end_dawn_${next.dayNumber}`,
      nightOrDay: `Ngày ${next.dayNumber}`,
      type: 'GAME_ENDED',
      result: winResult,
      timestamp: now,
    });
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  next.phase = 'DAY_DISCUSSION';
  next.updatedAt = now;
  return refreshPublicLog(next);
}

export function submitDeathReaction(
  state: GameState,
  playerId: string,
  targetId: string | null,
  now: number = Date.now(),
): GameState {
  const next = cloneState(state);
  if (next.phase !== 'DEATH_REACTION') {
    throw new Error('Không đang ở giai đoạn phản ứng tử vong.');
  }

  const reaction = next.pendingDeathReactions[next.currentReactionIndex];
  if (!reaction || reaction.playerId !== playerId || reaction.completed) {
    throw new Error('Không tìm thấy phản ứng hợp lệ cho người chơi này.');
  }

  reaction.completed = true;
  const label = `Ngày ${next.dayNumber}`;

  if (reaction.isActualHunter && targetId) {
    const target = next.players.find((p) => p.id === targetId && p.alive);
    if (target && target.banishedForDay !== next.dayNumber) {
      next.eventLog.push({
        id: `hunter_shot_${next.dayNumber}_${playerId}_${target.id}`,
        nightOrDay: label,
        type: 'PLAYER_ATTACKED',
        playerId: target.id,
        source: 'HUNTER_SHOT',
        timestamp: now,
      });
      const { newlyDeadIds } = processDeathQueue(
        next,
        [{ playerId: target.id, cause: 'HUNTER_SHOT' }],
        label,
        now,
      );
      next.dawnDeadPlayerIds = [...new Set([...next.dawnDeadPlayerIds, ...newlyDeadIds])];
    }
  }

  // Advance to next pending reaction if another Hunter/decoy was queued (e.g., Lover Hunter!)
  const nextPendingIdx = next.pendingDeathReactions.findIndex((r) => !r.completed);
  if (nextPendingIdx >= 0) {
    next.currentReactionIndex = nextPendingIdx;
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  next.pendingDeathReactions = [];
  next.currentReactionIndex = 0;

  const winResult = evaluateWinConditions(next, label);
  if (winResult) {
    next.result = winResult;
    next.phase = 'GAME_OVER';
    next.eventLog.push({
      id: `game_end_react_${next.dayNumber}`,
      nightOrDay: label,
      type: 'GAME_ENDED',
      result: winResult,
      timestamp: now,
    });
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // If death reaction happened after Day Lynch, check Troublemaker 2nd lynch or move to next Night
  if (next.dayVoting) {
    if (next.dayVoting.lynchAttemptNumber < next.dayVoting.lynchAttemptsAllowed) {
      next.dayVoting.lynchAttemptNumber += 1;
      next.dayVoting.ballots = {};
      next.dayVoting.revoteCandidateIds = null;
      next.dayVoting.lastLynchOutcomeMessage =
        'Lượt xử lý xong — Kẻ phá rối cho phép bỏ phiếu treo cổ lượt thứ 2!';
      next.phase = 'DAY_VOTING';
    } else {
      next.dayVoting = null;
      next.phase = 'NIGHT_INTRO';
      next.nightNumber += 1;
    }
  } else {
    next.phase = 'DAY_DISCUSSION';
  }
  next.updatedAt = now;
  return refreshPublicLog(next);
}

export function startDayVoting(state: GameState, now: number = Date.now()): GameState {
  const next = cloneState(state);
  const lynchAttemptsAllowed = next.troublemakerTriggeredForDay === next.dayNumber ? 2 : 1;
  next.dayVoting = {
    lynchAttemptsAllowed,
    lynchAttemptNumber: 1,
    ballots: {},
    revoteCandidateIds: null,
    lastLynchOutcomeMessage: null,
  };
  next.phase = 'DAY_VOTING';
  next.updatedAt = now;
  return next;
}

export function submitAccurateDayVotesAndResolve(
  state: GameState,
  ballots: Record<string, string | null>,
  now: number = Date.now(),
): GameState {
  const next = cloneState(state);
  if (!next.dayVoting || next.phase !== 'DAY_VOTING') {
    throw new Error('Không đang ở giai đoạn bỏ phiếu ban ngày.');
  }
  const resolution = resolveDayVotes(
    ballots,
    next.players,
    next.dayNumber,
    next.dayVoting.revoteCandidateIds,
  );
  return applyDayVoteOutcome(next, resolution, now);
}

export function submitQuickDayLynchAndResolve(
  state: GameState,
  targetId: string | null,
  now: number = Date.now(),
): GameState {
  const next = cloneState(state);
  if (!next.dayVoting || next.phase !== 'DAY_VOTING') {
    throw new Error('Không đang ở giai đoạn bỏ phiếu ban ngày.');
  }
  const resolution = resolveQuickDayLynch(targetId, next.players);
  return applyDayVoteOutcome(next, resolution, now);
}

function applyDayVoteOutcome(
  next: GameState,
  resolution: ReturnType<typeof resolveDayVotes>,
  now: number,
): GameState {
  const voting = next.dayVoting!;
  const dayLabel = `Ngày ${next.dayNumber}`;

  next.eventLog.push({
    id: `vote_${next.dayNumber}_${voting.lynchAttemptNumber}_${next.eventLog.length}`,
    nightOrDay: dayLabel,
    type: 'VOTE_RESOLVED',
    dayNumber: next.dayNumber,
    lynchedPlayerId: resolution.lynchedPlayerId,
    isTie: resolution.isTie,
    counts: resolution.counts,
    timestamp: now,
  });

  // Handle first tie -> trigger revote among tied players
  if (resolution.isTie && !voting.revoteCandidateIds && resolution.tiedPlayerIds.length > 1) {
    voting.revoteCandidateIds = resolution.tiedPlayerIds;
    voting.ballots = {};
    voting.lastLynchOutcomeMessage =
      'Phiếu hòa! Mời làng bỏ phiếu lại chỉ giữa những người đồng phiếu cao nhất.';
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // Second tie or explicit no-lynch
  if (resolution.isTie) {
    voting.revoteCandidateIds = null;
    voting.lastLynchOutcomeMessage = 'Hòa phiếu lần hai — hôm nay không có ai bị treo cổ.';
  }

  // Prince immunity revealed
  if (resolution.princeRevealedId) {
    const prince = next.players.find((p) => p.id === resolution.princeRevealedId);
    if (prince) {
      prince.princeImmunityUsed = true;
      next.eventLog.push({
        id: `prince_${next.dayNumber}_${prince.id}`,
        nightOrDay: dayLabel,
        type: 'PRINCE_IMMUNITY_TRIGGERED',
        playerId: prince.id,
        timestamp: now,
      });
    }
    next.dayVoting = null;
    next.phase = 'NIGHT_INTRO';
    next.nightNumber += 1;
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // Execute lynch if chosen
  if (resolution.lynchedPlayerId) {
    const target = next.players.find((p) => p.id === resolution.lynchedPlayerId);
    if (target) {
      voting.lastLynchOutcomeMessage = `${target.name} đã bị treo cổ.`;
    }
    processDeathQueue(
      next,
      [{ playerId: resolution.lynchedPlayerId, cause: 'LYNCH' }],
      dayLabel,
      now,
    );
  } else if (!resolution.isTie) {
    voting.lastLynchOutcomeMessage = 'Ngôi làng quyết định không treo cổ ai hôm nay.';
  }

  // Check pending death reactions (Hunter!)
  const pendingIndex = next.pendingDeathReactions.findIndex((r) => !r.completed);
  if (pendingIndex >= 0) {
    next.currentReactionIndex = pendingIndex;
    next.phase = 'DEATH_REACTION';
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // Check victory
  const winResult = evaluateWinConditions(next, dayLabel);
  if (winResult) {
    next.result = winResult;
    next.phase = 'GAME_OVER';
    next.eventLog.push({
      id: `game_end_day_${next.dayNumber}`,
      nightOrDay: dayLabel,
      type: 'GAME_ENDED',
      result: winResult,
      timestamp: now,
    });
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // Troublemaker second lynch opportunity on same day
  if (voting.lynchAttemptNumber < voting.lynchAttemptsAllowed) {
    voting.lynchAttemptNumber += 1;
    voting.ballots = {};
    voting.revoteCandidateIds = null;
    voting.lastLynchOutcomeMessage = `${voting.lastLynchOutcomeMessage ?? ''} Kẻ phá rối đã kích hoạt lượt treo cổ thứ 2!`;
    next.updatedAt = now;
    return refreshPublicLog(next);
  }

  // End Day -> Transition to next Night
  next.dayVoting = null;
  next.phase = 'NIGHT_INTRO';
  next.nightNumber += 1;
  next.updatedAt = now;
  return refreshPublicLog(next);
}

// Mason violation rule helper (callable if moderator/players confirm someone verbally leaked Masons)
export function penalizeMasonLeak(
  state: GameState,
  violatorIds: readonly string[],
  now: number = Date.now(),
): GameState {
  const next = cloneState(state);
  const label = next.dayNumber > 0 ? `Ngày ${next.dayNumber}` : `Đêm ${next.nightNumber}`;
  const entries: DeathQueueEntry[] = violatorIds.map((id) => ({
    playerId: id,
    cause: 'MASON_VIOLATION',
  }));
  processDeathQueue(next, entries, label, now);
  const winResult = evaluateWinConditions(next, label);
  if (winResult) {
    next.result = winResult;
    next.phase = 'GAME_OVER';
    next.eventLog.push({
      id: `game_end_mason_${now}`,
      nightOrDay: label,
      type: 'GAME_ENDED',
      result: winResult,
      timestamp: now,
    });
  }
  next.updatedAt = now;
  return refreshPublicLog(next);
}
