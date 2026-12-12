import { getRoleById } from '@/data/roles';
import type {
  BlindTurnPrompt,
  BlindTurnPromptOption,
  DeckAllocation,
  GameState,
  NightRoundType,
  PlayerRuntimeState,
} from '@/domain/types';

// Blind rounds depend ONLY on the public deck so dead/spent roles never leak information.
export function planNightRounds(publicDeck: DeckAllocation): NightRoundType[] {
  const hasWitch = (publicDeck['witch'] ?? 0) > 0;
  return hasWitch ? ['MAIN', 'REACTION'] : ['MAIN'];
}

export function estimateNightDurationSeconds(
  aliveCount: number,
  turnDurationSeconds: number,
  publicDeck: DeckAllocation,
): number {
  const rounds = planNightRounds(publicDeck).length;
  return aliveCount * turnDurationSeconds * rounds;
}

function getTeammateNames(
  actor: PlayerRuntimeState,
  players: readonly PlayerRuntimeState[],
): string[] {
  if (actor.recognitionGroup === 'none') return [];
  return players
    .filter(
      (p) =>
        p.id !== actor.id &&
        p.recognitionGroup === actor.recognitionGroup &&
        (actor.recognitionGroup !== 'masons' || p.currentRoleId === 'mason'),
    )
    .map((p) => p.name);
}

function buildAliveOptions(
  players: readonly PlayerRuntimeState[],
  actorId: string,
  opts: {
    allowSelf: boolean;
    excludeIds?: readonly string[];
    excludeWolfPack?: boolean;
  },
): BlindTurnPromptOption[] {
  const excluded = new Set(opts.excludeIds ?? []);
  return players
    .filter((p) => {
      if (!p.alive) return false;
      if (!opts.allowSelf && p.id === actorId) return false;
      if (excluded.has(p.id)) return false;
      if (
        opts.excludeWolfPack &&
        p.actualFaction === 'werewolf' &&
        p.recognitionGroup === 'wolf_pack'
      ) {
        return false;
      }
      return true;
    })
    .map((p) => ({
      id: p.id,
      label: p.name,
      sublabel: `Ghế ${p.seatIndex + 1}`,
    }));
}

function makeDecoyPrompt(
  actor: PlayerRuntimeState,
  players: readonly PlayerRuntimeState[],
  roundType: NightRoundType,
  privateNotice: string | null,
  teammateHintNames: string[] = [],
): BlindTurnPrompt {
  return {
    playerId: actor.id,
    playerName: actor.name,
    roundType,
    isDecoy: true,
    heading: roundType === 'REACTION' ? 'Quan sát phản ứng đêm' : 'Lượt quan sát ban đêm',
    instruction:
      roundType === 'REACTION'
        ? 'Hãy giữ nhịp thở đều và chọn một người chơi bạn muốn theo dõi kỹ hơn vào sáng mai.'
        : 'Chọn một người chơi bạn đang nghi ngờ nhất để hoàn thành lượt thao tác bí mật.',
    privateNotice,
    teammateHintNames,
    wolfProposalHint: null,
    witchVictimName: null,
    witchHealRemaining: 0,
    witchPoisonRemaining: 0,
    selectionMode: 'single',
    allowSkip: true,
    skipLabel: 'Không nghi ngờ ai',
    options: buildAliveOptions(players, actor.id, { allowSelf: false }),
  };
}

export function buildBlindTurnPrompt(
  state: GameState,
  playerId: string,
  roundType: NightRoundType,
): BlindTurnPrompt {
  const actor = state.players.find((p) => p.id === playerId);
  if (!actor) {
    throw new Error(`Không tìm thấy người chơi ${playerId}`);
  }

  const isFirstNight = state.nightNumber === 1;
  const justTurnedCursed =
    actor.originalRoleId === 'cursed' &&
    actor.currentRoleId === 'werewolf' &&
    state.eventLog.some(
      (e) =>
        e.type === 'ROLE_CHANGED' &&
        e.playerId === actor.id &&
        e.nightOrDay === `Đêm ${state.nightNumber}`,
    );
  const justRevealedDrunk =
    actor.originalRoleId === 'drunk' && actor.drunkRevealed && state.nightNumber === 3;
  const teammateHintNames =
    isFirstNight || justTurnedCursed || justRevealedDrunk
      ? getTeammateNames(actor, state.players)
      : [];

  const loverNote = actor.loverPartnerId
    ? `Bạn và ${state.players.find((p) => p.id === actor.loverPartnerId)?.name ?? 'người ấy'} đang là Cặp đôi sinh mệnh.`
    : null;

  const promotedNotice =
    actor.currentRoleId === 'seer' && actor.originalRoleId === 'apprentice_seer'
      ? 'Tiên tri trước đó đã ngã xuống — bạn đã tiếp quản quyền Tiên tri!'
      : actor.currentRoleId === 'drunk'
        ? null
        : actor.originalRoleId === 'drunk' && actor.drunkRevealed && state.nightNumber === 3
          ? `Bạn đã tỉnh rượu! Vai trò thật sự của bạn là: ${getRoleById(actor.currentRoleId)?.name ?? actor.currentRoleId}.`
          : null;

  const baseNotice = [loverNote, promotedNotice].filter(Boolean).join(' ') || null;

  // Round 2: Reaction Round (Witch only, everyone else gets identical decoy prompt)
  if (roundType === 'REACTION') {
    if (actor.currentRoleId !== 'witch') {
      return makeDecoyPrompt(actor, state.players, roundType, baseNotice);
    }

    const healUsed = actor.abilityUses['witch_heal'] ?? 0;
    const poisonUsed = actor.abilityUses['witch_poison'] ?? 0;
    const healRemaining = Math.max(0, 1 - healUsed);
    const poisonRemaining = Math.max(0, 1 - poisonUsed);

    const firstVictimId = state.pendingWolfVictims[0] ?? null;
    const victim = firstVictimId ? state.players.find((p) => p.id === firstVictimId) : null;

    return {
      playerId: actor.id,
      playerName: actor.name,
      roundType: 'REACTION',
      isDecoy: false,
      heading: 'Phản ứng ban đêm',
      instruction:
        'Xem thông tin nạn nhân bị Sói nhắm tới đêm nay và quyết định có sử dụng bình cứu hoặc bình độc hay không.',
      privateNotice: baseNotice,
      teammateHintNames: [],
      wolfProposalHint: null,
      witchVictimName: victim ? victim.name : null,
      witchHealRemaining: healRemaining,
      witchPoisonRemaining: poisonRemaining,
      selectionMode: 'witch_dual',
      allowSkip: true,
      skipLabel: 'Không dùng thuốc đêm nay',
      options: buildAliveOptions(state.players, actor.id, { allowSelf: true }),
    };
  }

  // Round 1: MAIN
  // 1. Attacking Werewolves (werewolf, wolf_cub, lone_wolf, converted cursed)
  if (actor.canParticipateInWolfAttack) {
    const firstNightBlocked = isFirstNight && state.config.firstNightRule === 'no_wolf_kill';
    const diseasedBlocked = state.wolfAttackBlockedUntilNight >= state.nightNumber;

    // Optional sequential proposal hint from earlier wolves this night
    let proposalHint: string | null = null;
    if (state.config.sequentialWolfProposal && state.nightRoundState) {
      const priorVotes = Object.values(state.nightRoundState.actions)
        .filter((a) => a.kind === 'WOLF_VOTE' && a.targetIds.length > 0)
        .map((a) => {
          const voter = state.players.find((p) => p.id === a.playerId)?.name ?? 'Sói';
          const target = state.players.find((p) => p.id === a.targetIds[0])?.name ?? '';
          return `${voter} đề xuất ${target}`;
        });
      if (priorVotes.length > 0) {
        proposalHint = priorVotes.join(' · ');
      }
    }

    const wolfNoticeParts = [
      baseNotice,
      actor.originalRoleId === 'cursed' && actor.currentRoleId === 'werewolf'
        ? 'Lời nguyền đã kích hoạt! Từ đêm nay bạn thuộc phe Ma sói.'
        : null,
      diseasedBlocked
        ? 'Bầy Sói đang bị nhiễm bệnh từ Người bệnh — đêm nay đòn tấn công sẽ bị vô hiệu.'
        : null,
      firstNightBlocked
        ? 'Luật đêm đầu không cho phép Sói giết người — hãy chọn thao tác giữ nhịp.'
        : null,
    ].filter(Boolean);

    if (firstNightBlocked || diseasedBlocked) {
      return makeDecoyPrompt(
        actor,
        state.players,
        'MAIN',
        wolfNoticeParts.join(' '),
        teammateHintNames,
      );
    }

    return {
      playerId: actor.id,
      playerName: actor.name,
      roundType: 'MAIN',
      isDecoy: false,
      heading: 'Lựa chọn mục tiêu đêm nay',
      instruction:
        'Bỏ phiếu chọn một người chơi không thuộc bầy Sói để tấn công trong đêm nay.',
      privateNotice: wolfNoticeParts.join(' ') || null,
      teammateHintNames,
      wolfProposalHint: proposalHint,
      witchVictimName: null,
      witchHealRemaining: 0,
      witchPoisonRemaining: 0,
      selectionMode: 'single',
      allowSkip: state.config.allowWolfSkip,
      skipLabel: 'Không tấn công đêm nay',
      options: buildAliveOptions(state.players, actor.id, {
        allowSelf: false,
        excludeWolfPack: true,
      }),
    };
  }

  // 2. Role-specific Main Night Actions
  switch (actor.currentRoleId) {
    case 'seer':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Lượt soi bí mật',
        instruction: 'Chọn một người chơi còn sống để biết họ có thuộc phe Ma sói hay không.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };

    case 'aura_seer':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Soi hào quang chức năng',
        instruction:
          'Chọn một người chơi để biết họ có sở hữu vai trò đặc biệt (không phải Dân thường hay Sói thường) không.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };

    case 'pi': {
      const piUsed = (actor.abilityUses['pi_investigate'] ?? 0) >= 1;
      if (piUsed) {
        return makeDecoyPrompt(
          actor,
          state.players,
          'MAIN',
          [baseNotice, 'Bạn đã dùng hết 1 lần điều tra của Thám tử.'].filter(Boolean).join(' '),
        );
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Điều tra cụm 3 ghế',
        instruction:
          'Bạn có 1 lần duy nhất trong ván: chọn 1 người để kiểm tra xem họ hoặc 2 người ngồi kề có Ma sói không.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: true,
        skipLabel: 'Để dành cho đêm sau',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: true }),
      };
    }

    case 'sorceress':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Dò tìm Tiên tri',
        instruction: 'Chọn một người chơi còn sống để biết người đó có phải là Tiên tri không.',
        privateNotice: baseNotice,
        teammateHintNames: [],
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };

    case 'bodyguard':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Bảo vệ đêm nay',
        instruction:
          'Chọn một người chơi khác để che chở khỏi đòn tấn công ban đêm (không lặp lại người đêm trước).',
        privateNotice: actor.lastProtectedTargetId
          ? `Đêm trước bạn đã bảo vệ ${state.players.find((p) => p.id === actor.lastProtectedTargetId)?.name ?? 'người trước'}.`
          : baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, {
          allowSelf: false,
          excludeIds: actor.lastProtectedTargetId ? [actor.lastProtectedTargetId] : [],
        }),
      };

    case 'priest': {
      const priestUsed = (actor.abilityUses['priest_bless'] ?? 0) >= 1;
      if (priestUsed) {
        return makeDecoyPrompt(
          actor,
          state.players,
          'MAIN',
          [baseNotice, 'Bạn đã ban phước thánh trong ván này rồi.'].filter(Boolean).join(' '),
        );
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Ban phước bảo hộ',
        instruction:
          'Bạn có 1 lần duy nhất ban khiên miễn tử ban đêm cho 1 người chơi khác (tồn tại đến khi đỡ đòn).',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: true,
        skipLabel: 'Để dành phước lành',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };
    }

    case 'spellcaster':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Yểm bùa câm lặng',
        instruction: 'Chọn một người chơi bị cấm phát biểu vào ngày mai (không lặp người cũ).',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: true,
        skipLabel: 'Không khóa miệng ai',
        options: buildAliveOptions(state.players, actor.id, {
          allowSelf: true,
          excludeIds: actor.lastSilencedTargetId ? [actor.lastSilencedTargetId] : [],
        }),
      };

    case 'old_hag':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Trục xuất khỏi làng',
        instruction: 'Chọn một người chơi khác phải rời làng suốt ngày mai (không tự chọn mình).',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: true,
        skipLabel: 'Không trục xuất ai',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };

    case 'troublemaker': {
      const used = (actor.abilityUses['troublemaker_stir'] ?? 0) >= 1;
      if (used) {
        return makeDecoyPrompt(
          actor,
          state.players,
          'MAIN',
          [baseNotice, 'Bạn đã kích hoạt gây rối trong ván này rồi.'].filter(Boolean).join(' '),
        );
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Khuấy động ngôi làng',
        instruction:
          'Bạn có muốn kích hoạt 2 lượt treo cổ vào ngày mai không? (Chỉ sử dụng 1 lần duy nhất trong ván).',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'confirm_only',
        allowSkip: true,
        skipLabel: 'Giữ nguyên 1 lượt treo cổ',
        options: [{ id: 'STIR_TROUBLE', label: 'Kích hoạt 2 lượt treo cổ ngày mai' }],
      };
    }

    case 'cupid': {
      if (!isFirstNight || (actor.abilityUses['cupid_link'] ?? 0) >= 1) {
        return makeDecoyPrompt(actor, state.players, 'MAIN', baseNotice);
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Mũi tên tình yêu',
        instruction: 'Đêm đầu tiên: chọn đúng 2 người chơi (có thể chọn bản thân) để ghép thành Cặp đôi.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'double',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: true }),
      };
    }

    case 'doppelganger': {
      if (!isFirstNight || (actor.abilityUses['doppelganger_copy'] ?? 0) >= 1) {
        return makeDecoyPrompt(actor, state.players, 'MAIN', baseNotice);
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Chọn bản gốc nhân bản',
        instruction: 'Chọn một người chơi để bí mật thừa kế vai trò của họ nếu họ bị chết.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };
    }

    case 'cult_leader':
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Kết nạp giáo phái',
        instruction: 'Chọn một người chơi còn sống để kết nạp vào giáo phái của bạn.',
        privateNotice: `Hiện có ${state.players.filter((p) => p.alive && p.inCult).length}/${state.players.filter((p) => p.alive).length} người còn sống thuộc giáo phái.`,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'single',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };

    case 'hoodlum': {
      if (!isFirstNight || (actor.abilityUses['hoodlum_targets'] ?? 0) >= 1) {
        return makeDecoyPrompt(actor, state.players, 'MAIN', baseNotice);
      }
      return {
        playerId: actor.id,
        playerName: actor.name,
        roundType: 'MAIN',
        isDecoy: false,
        heading: 'Đánh dấu hai mục tiêu',
        instruction:
          'Chọn đúng 2 người chơi khác. Nếu cuối trận cả 2 đều chết và bạn còn sống, bạn thắng.',
        privateNotice: baseNotice,
        teammateHintNames,
        wolfProposalHint: null,
        witchVictimName: null,
        witchHealRemaining: 0,
        witchPoisonRemaining: 0,
        selectionMode: 'double',
        allowSkip: false,
        skipLabel: 'Bỏ qua',
        options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
      };
    }

    case 'cursed': {
      const cursedNotice = [
        baseNotice,
        'Bạn hiện vẫn thuộc phe Dân làng và Tiên tri soi bạn là Dân.',
      ]
        .filter(Boolean)
        .join(' ');
      return makeDecoyPrompt(actor, state.players, 'MAIN', cursedNotice);
    }

    case 'minion': {
      const minionNotice = [
        baseNotice,
        'Bạn là Kẻ phản bội thuộc phe Ma sói. Không tham gia cắn đêm, hãy bảo vệ Sói vào ban ngày.',
      ]
        .filter(Boolean)
        .join(' ');
      return makeDecoyPrompt(actor, state.players, 'MAIN', minionNotice, teammateHintNames);
    }

    case 'mason': {
      const masonNotice = [
        baseNotice,
        'Tuyệt đối không nhắc hoặc ám chỉ thân phận Sinh đôi vào ban ngày.',
      ]
        .filter(Boolean)
        .join(' ');
      return makeDecoyPrompt(actor, state.players, 'MAIN', masonNotice, teammateHintNames);
    }

    default:
      return makeDecoyPrompt(actor, state.players, 'MAIN', baseNotice, teammateHintNames);
  }
}

export function buildDeathReactionPrompt(
  state: GameState,
  reactionPlayerId: string,
  isActualHunter: boolean,
): BlindTurnPrompt {
  const actor = state.players.find((p) => p.id === reactionPlayerId);
  if (!actor) {
    throw new Error(`Không tìm thấy người chơi phản ứng tử vong: ${reactionPlayerId}`);
  }

  if (isActualHunter) {
    return {
      playerId: actor.id,
      playerName: actor.name,
      roundType: 'DEATH_REACTION',
      isDecoy: false,
      heading: 'Xác nhận rời cuộc chơi',
      instruction:
        'Bạn là Thợ săn vừa ngã xuống! Chọn một người chơi còn sống để nổ phát súng cuối cùng, hoặc bắn lên trời để bỏ qua.',
      privateNotice: 'Lựa chọn của bạn sẽ được áp dụng ngay trước khi kiểm tra kết quả trận đấu.',
      teammateHintNames: [],
      wolfProposalHint: null,
      witchVictimName: null,
      witchHealRemaining: 0,
      witchPoisonRemaining: 0,
      selectionMode: 'single',
      allowSkip: true,
      skipLabel: 'Bắn chỉ thiên (Không kéo theo ai)',
      options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
    };
  }

  return {
    playerId: actor.id,
    playerName: actor.name,
    roundType: 'DEATH_REACTION',
    isDecoy: true,
    heading: 'Xác nhận rời cuộc chơi',
    instruction:
      'Bạn đã bị loại khỏi ván đấu. Đánh dấu người bạn nghi ngờ nhất trong im lặng trước khi trả máy lại cho bàn chơi.',
    privateNotice: 'Hãy giữ bí mật thông tin vừa thấy trên màn hình.',
    teammateHintNames: [],
    wolfProposalHint: null,
    witchVictimName: null,
    witchHealRemaining: 0,
    witchPoisonRemaining: 0,
    selectionMode: 'single',
    allowSkip: true,
    skipLabel: 'Xác nhận rời trận',
    options: buildAliveOptions(state.players, actor.id, { allowSelf: false }),
  };
}
