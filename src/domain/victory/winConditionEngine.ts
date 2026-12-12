import type { GameResult, GameState, WinWinner } from '@/domain/types';

export function evaluateWinConditions(
  state: GameState,
  nightOrDayLabel: string,
): GameResult | null {
  // Never conclude victory while mandatory death reactions (e.g., Hunter shot) remain unresolved
  const hasUnresolvedHunter = state.pendingDeathReactions.some(
    (r) => !r.completed && r.isActualHunter,
  );
  if (hasUnresolvedHunter) {
    return null;
  }

  const players = state.players;
  const alivePlayers = players.filter((p) => p.alive);
  const winners: WinWinner[] = [];

  // 1. Tanner personal death win
  const deadTanners = players.filter((p) => !p.alive && p.currentRoleId === 'tanner');
  if (deadTanners.length > 0) {
    winners.push({
      faction: 'solo',
      playerIds: deadTanners.map((t) => t.id),
      winCondition: 'PERSONAL_DEATH',
      title: 'Chán đời chiến thắng!',
      reason: `${deadTanners.map((t) => t.name).join(', ')} đã bị loại khỏi cuộc chơi và hoàn thành mục tiêu của Chán đời.`,
    });
  }

  // 2. Cross-faction Cupid Lovers last 2 standing
  if (alivePlayers.length === 2) {
    const [p1, p2] = alivePlayers;
    if (
      p1 &&
      p2 &&
      p1.loverPartnerId === p2.id &&
      p2.loverPartnerId === p1.id &&
      p1.winConditions.includes('LOVERS_LAST_STANDING') &&
      p2.winConditions.includes('LOVERS_LAST_STANDING')
    ) {
      winners.push({
        faction: 'lovers',
        playerIds: [p1.id, p2.id],
        winCondition: 'LOVERS_LAST_STANDING',
        title: 'Cặp đôi khác phe chiến thắng!',
        reason: `${p1.name} và ${p2.name} là hai người sống sót cuối cùng của ngôi làng.`,
      });
    }
  }

  // 3. Cult Leader control: all living players belong to the cult
  const cultLeadersInGame = players.filter((p) => p.currentRoleId === 'cult_leader');
  if (
    cultLeadersInGame.length > 0 &&
    alivePlayers.length > 0 &&
    alivePlayers.every((p) => p.inCult) &&
    (alivePlayers.length > 1 || cultLeadersInGame.some((cl) => cl.alive))
  ) {
    winners.push({
      faction: 'third_party',
      playerIds: cultLeadersInGame.map((cl) => cl.id),
      winCondition: 'CULT_CONTROL',
      title: 'Giáo phái chiến thắng!',
      reason: 'Toàn bộ người chơi còn sống đều đã gia nhập giáo phái bí mật.',
    });
  }

  // Evaluate standard Werewolf vs Villager balance (only if lovers haven't exclusively sealed it)
  const livingKillWolves = alivePlayers.filter((p) => p.canParticipateInWolfAttack);
  const livingNonKillWolves = alivePlayers.filter((p) => !p.canParticipateInWolfAttack);
  const loversOverride = winners.some((w) => w.winCondition === 'LOVERS_LAST_STANDING');

  if (!loversOverride) {
    // 4. Villagers win when all attacking Werewolves are eliminated
    if (livingKillWolves.length === 0) {
      const villagerSide = players.filter((p) => p.actualFaction === 'villager');
      winners.push({
        faction: 'villager',
        playerIds: villagerSide.map((v) => v.id),
        winCondition: 'ELIMINATE_WOLVES',
        title: 'Phe Dân làng chiến thắng!',
        reason: 'Toàn bộ Ma sói gây hại trong làng đã bị tiêu diệt.',
      });
    } else if (livingKillWolves.length >= livingNonKillWolves.length) {
      // 5. Wolf Control (parity or majority by attacking wolves)
      const livingLoneWolves = livingKillWolves.filter((p) => p.currentRoleId === 'lone_wolf');
      const otherLivingWolves = livingKillWolves.filter((p) => p.currentRoleId !== 'lone_wolf');

      if (livingLoneWolves.length === 1 && otherLivingWolves.length === 0 && alivePlayers.length <= 2) {
        winners.push({
          faction: 'solo',
          playerIds: [livingLoneWolves[0]!.id],
          winCondition: 'LAST_SURVIVOR',
          title: 'Sói cô đơn chiến thắng!',
          reason: `${livingLoneWolves[0]!.name} là con Sói duy nhất còn sống sót khi ngôi làng sụp đổ.`,
        });
      } else {
        // Regular Werewolf team wins; Lone Wolf does NOT win if another wolf is still alive
        const wolfWinners = players.filter(
          (p) =>
            p.actualFaction === 'werewolf' &&
            (p.currentRoleId !== 'lone_wolf' || otherLivingWolves.length === 0),
        );
        winners.push({
          faction: 'werewolf',
          playerIds: wolfWinners.map((w) => w.id),
          winCondition: 'WOLF_CONTROL',
          title: 'Phe Ma sói chiến thắng!',
          reason:
            livingLoneWolves.length > 0 && otherLivingWolves.length > 0
              ? 'Phe Ma sói đã áp đảo ngôi làng (Sói cô đơn thất bại vì vẫn còn đồng bọn Sói khác sống sót).'
              : 'Số lượng Ma sói đã ngang bằng hoặc áp đảo số dân làng còn sống.',
        });
      }
    }
  }

  if (winners.length === 0) {
    return null;
  }

  // 6. Check Hoodlum co-win when game ends
  const winningHoodlums = alivePlayers.filter((p) => {
    if (p.currentRoleId !== 'hoodlum' || p.hoodlumTargetIds.length < 2) return false;
    return p.hoodlumTargetIds.every((targetId) => {
      const target = players.find((pl) => pl.id === targetId);
      return target ? !target.alive : false;
    });
  });

  if (winningHoodlums.length > 0) {
    winners.push({
      faction: 'third_party',
      playerIds: winningHoodlums.map((h) => h.id),
      winCondition: 'TARGETS_DEAD',
      title: 'Du côn đồng chiến thắng!',
      reason: `${winningHoodlums.map((h) => h.name).join(', ')} vẫn còn sống và cả hai mục tiêu chỉ định đều đã chết.`,
    });
  }

  return {
    endedAtNightOrDay: nightOrDayLabel,
    winners,
    summary: winners.map((w) => `${w.title} ${w.reason}`).join(' '),
  };
}
