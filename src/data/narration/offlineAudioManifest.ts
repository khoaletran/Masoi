import type { NarrationStyle, TtsNeuralVoiceChoice } from '@/domain/types';

export type NeuralVoiceId = 'vi-VN-NamMinhNeural' | 'vi-VN-HoaiMyNeural';

export type OfflineNarrationClipKey =
  | 'test_sample'
  | 'game_start'
  | 'night_fall_1'
  | 'night_fall_2'
  | 'night_fall_3'
  | 'night_fall_4'
  | 'night_fall_5'
  | 'night_fall_6'
  | 'night_fall_generic'
  | 'turn_seat_1'
  | 'turn_seat_2'
  | 'turn_seat_3'
  | 'turn_seat_4'
  | 'turn_seat_5'
  | 'turn_seat_6'
  | 'turn_seat_7'
  | 'turn_seat_8'
  | 'turn_seat_9'
  | 'turn_seat_10'
  | 'turn_seat_11'
  | 'turn_seat_12'
  | 'turn_seat_13'
  | 'turn_seat_14'
  | 'turn_seat_15'
  | 'turn_complete'
  | 'dawn_peaceful'
  | 'dawn_single_death'
  | 'dawn_multi_death'
  | 'discussion_start'
  | 'voting_start'
  | 'vote_tie'
  | 'execution'
  | 'no_execution'
  | 'prince_immunity'
  | 'game_over_villager'
  | 'game_over_werewolf'
  | 'game_over_other';

export const OFFLINE_AUDIO_TEXTS: Record<OfflineNarrationClipKey, string> = {
  test_sample:
    'Đêm thứ nhất buông xuống ngôi làng. Mọi người hãy nhắm mắt và giữ bí mật vai trò.',
  game_start:
    'Màn sương lạnh phủ xuống ngôi làng. Tất cả hãy giữ chặt lá bài bí mật và sẵn sàng.',
  night_fall_1:
    'Đêm thứ nhất buông xuống. Tất cả dân làng hãy nhắm mắt lại.',
  night_fall_2:
    'Đêm thứ hai đã tới. Mọi người nhắm mắt lại và giữ im lặng tuyệt đối.',
  night_fall_3:
    'Đêm thứ ba buông xuống. Cả ngôi làng cùng chìm vào giấc ngủ sâu.',
  night_fall_4:
    'Đêm thứ tư bắt đầu. Tất cả hãy nhắm mắt và chờ đợi đến lượt mình.',
  night_fall_5:
    'Đêm thứ năm lại kéo về. Xin mời mọi người nhắm mắt lại.',
  night_fall_6:
    'Đêm thứ sáu buông xuống. Hãy giữ im lặng và nhắm mắt lại.',
  night_fall_generic:
    'Màn đêm lại buông xuống ngôi làng. Tất cả hãy nhắm mắt lại.',
  turn_seat_1: 'Mời người chơi số 1 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_2: 'Mời người chơi số 2 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_3: 'Mời người chơi số 3 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_4: 'Mời người chơi số 4 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_5: 'Mời người chơi số 5 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_6: 'Mời người chơi số 6 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_7: 'Mời người chơi số 7 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_8: 'Mời người chơi số 8 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_9: 'Mời người chơi số 9 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_10: 'Mời người chơi số 10 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_11: 'Mời người chơi số 11 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_12: 'Mời người chơi số 12 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_13: 'Mời người chơi số 13 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_14: 'Mời người chơi số 14 nhận điện thoại và thực hiện lượt bí mật.',
  turn_seat_15: 'Mời người chơi số 15 nhận điện thoại và thực hiện lượt bí mật.',
  turn_complete:
    'Lượt đã khép lại. Đặt máy xuống bàn và giữ im lặng.',
  dawn_peaceful:
    'Bình minh ló rạng trong bình yên. Đêm qua không có ai thiệt mạng.',
  dawn_single_death:
    'Bình minh đã đến. Đêm qua ngôi làng vừa mất đi một người. Hãy nhìn lên màn hình.',
  dawn_multi_death:
    'Bình minh nhuốm màu tang tóc. Đêm qua nhiều người đã không còn trở lại.',
  discussion_start:
    'Phiên thảo luận ban ngày bắt đầu. Ai đang nói dối giữa vòng tròn này?',
  voting_start:
    'Thời khắc phán xét đã điểm. Xin mời cả làng bỏ phiếu treo cổ.',
  vote_tie:
    'Số phiếu đang hòa nhau. Mọi người vui lòng bỏ phiếu lại.',
  execution:
    'Ngôi làng đã đưa ra quyết định treo cổ. Một người vừa rời khỏi cuộc chơi.',
  no_execution:
    'Hôm nay không có ai bị treo cổ. Bóng đêm lại sắp kéo về.',
  prince_immunity:
    'Hoàng tử đã lật bài miễn tử. Án treo cổ bị hủy bỏ và màn đêm lập tức buông xuống.',
  game_over_villager:
    'Màn đêm tan biến. Toàn bộ Ma sói đã bị tiêu diệt, phe Dân làng giành chiến thắng.',
  game_over_werewolf:
    'Bóng tối bao trùm ngôi làng. Phe Ma sói đã hoàn toàn áp đảo và giành chiến thắng.',
  game_over_other:
    'Trận đấu đã kết thúc với cục diện bất ngờ. Hãy xem kết quả chung cuộc trên màn hình.',
};

export const OFFLINE_AUDIO_KEYS = Object.keys(
  OFFLINE_AUDIO_TEXTS,
) as OfflineNarrationClipKey[];

export function resolveNeuralVoiceForStyle(
  settingVoice: TtsNeuralVoiceChoice | undefined,
  narrationStyle: NarrationStyle,
): NeuralVoiceId {
  if (settingVoice === 'vi-VN-NamMinhNeural' || settingVoice === 'vi-VN-HoaiMyNeural') {
    return settingVoice;
  }
  if (narrationStyle === 'fairytale' || narrationStyle === 'humorous') {
    return 'vi-VN-HoaiMyNeural';
  }
  return 'vi-VN-NamMinhNeural';
}

export function getOfflineAudioUrl(
  voice: NeuralVoiceId,
  clipKey: OfflineNarrationClipKey,
): string {
  const dir = voice === 'vi-VN-HoaiMyNeural' ? 'nu' : 'nam';
  return `/audio/narration/${dir}/${clipKey}.mp3`;
}

export function resolveNightFallClipKey(nightNumber: number): OfflineNarrationClipKey {
  switch (nightNumber) {
    case 1:
      return 'night_fall_1';
    case 2:
      return 'night_fall_2';
    case 3:
      return 'night_fall_3';
    case 4:
      return 'night_fall_4';
    case 5:
      return 'night_fall_5';
    case 6:
      return 'night_fall_6';
    default:
      return 'night_fall_generic';
  }
}

export function resolveTurnSeatClipKey(seatIndex: number): OfflineNarrationClipKey {
  const seatNum = seatIndex + 1;
  if (seatNum >= 1 && seatNum <= 15) {
    return `turn_seat_${seatNum}` as OfflineNarrationClipKey;
  }
  return 'turn_seat_1';
}

export function resolveGameOverClipKey(
  winnerFactions: readonly string[],
): OfflineNarrationClipKey {
  if (winnerFactions.length === 1) {
    if (winnerFactions[0] === 'villager') return 'game_over_villager';
    if (winnerFactions[0] === 'werewolf') return 'game_over_werewolf';
  }
  return 'game_over_other';
}
