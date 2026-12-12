import type { DeckAllocation, PlayStyle } from '@/domain/types';

export interface CuratedPreset {
  id: string;
  name: string;
  description: string;
  playerCount: number;
  playStyle: PlayStyle;
  allocation: DeckAllocation;
}

export const CURATED_PRESETS: CuratedPreset[] = [
  // 5 players
  {
    id: 'p5_classic_core',
    name: 'Làng Sương Mù (5 người)',
    description: 'Nhịp độ nhanh gọn, dễ làm quen với Tiên tri và Bảo vệ.',
    playerCount: 5,
    playStyle: 'classic',
    allocation: { werewolf: 1, seer: 1, bodyguard: 1, villager: 2 },
  },
  {
    id: 'p5_tactical_edge',
    name: 'Đấu Trí Kín Kẽ (5 người)',
    description: 'Kẻ bị nguyền rủa tạo biến số bất ngờ dù chỉ có 5 người.',
    playerCount: 5,
    playStyle: 'tactical',
    allocation: { werewolf: 1, seer: 1, hunter: 1, cursed: 1, villager: 1 },
  },

  // 6 players (primary target group)
  {
    id: 'p6_classic_village',
    name: 'Ngôi Làng Kinh Điển (6 người)',
    description: 'Bộ bài mẫu chuẩn mực cho nhóm 6 người: Tiên tri, Bảo vệ đối đầu 1 Sói + Kẻ phản bội hoặc 2 Sói cân sức.',
    playerCount: 6,
    playStyle: 'classic',
    allocation: { werewolf: 1, minion: 1, seer: 1, bodyguard: 1, hunter: 1, villager: 1 },
  },
  {
    id: 'p6_classic_twin_wolves',
    name: 'Song Sói Truy Sát (6 người)',
    description: '2 Ma sói đối đầu Tiên tri, Phù thủy và Thợ săn — kịch tính từ đêm đầu.',
    playerCount: 6,
    playStyle: 'classic',
    allocation: { werewolf: 2, seer: 1, witch: 1, hunter: 1, villager: 1 },
  },
  {
    id: 'p6_tactical_mindgames',
    name: 'Ảo Ảnh Đêm Đông (6 người)',
    description: 'Người hóa sói và Kẻ bị nguyền rủa khiến Tiên tri và Bảo vệ phải cân não.',
    playerCount: 6,
    playStyle: 'tactical',
    allocation: { werewolf: 1, seer: 1, bodyguard: 1, lycan: 1, cursed: 1, villager: 1 },
  },
  {
    id: 'p6_tactical_investigation',
    name: 'Mật Thám Làng Cổ (6 người)',
    description: 'Thám tử soi cụm 3 ghế kết hợp Người bệnh làm chậm bước tiến bầy Sói.',
    playerCount: 6,
    playStyle: 'tactical',
    allocation: { werewolf: 2, seer: 1, pi: 1, diseased: 1, bodyguard: 1 },
  },
  {
    id: 'p6_chaos_masquerade',
    name: 'Đêm Hỗn Loạn (6 người)',
    description: 'Thần tình yêu, Chán đời và Nhân bản tạo cục diện đa phe khó lường.',
    playerCount: 6,
    playStyle: 'chaos',
    allocation: { werewolf: 1, seer: 1, cupid: 1, tanner: 1, doppelganger: 1, villager: 1 },
  },
  {
    id: 'p6_chaos_cult',
    name: 'Giáo Phái Bóng Tối (6 người)',
    description: 'Trưởng giáo phái âm thầm thu phục cả làng giữa cuộc chiến Dân và Sói.',
    playerCount: 6,
    playStyle: 'chaos',
    allocation: { werewolf: 1, seer: 1, bodyguard: 1, cult_leader: 1, hunter: 1, villager: 1 },
  },

  // 7 players
  {
    id: 'p7_classic',
    name: 'Bình Minh Đẫm Máu (7 người)',
    description: '2 Ma sói đối đầu Tiên tri, Bảo vệ và Thợ săn.',
    playerCount: 7,
    playStyle: 'classic',
    allocation: { werewolf: 2, seer: 1, bodyguard: 1, hunter: 1, villager: 2 },
  },
  {
    id: 'p7_tactical',
    name: 'Lời Nguyền Cổ Xưa (7 người)',
    description: 'Phù thủy 2 bình thuốc cân bằng sức ép từ 2 Ma sói và Thằng ngốc.',
    playerCount: 7,
    playStyle: 'tactical',
    allocation: { werewolf: 2, seer: 1, witch: 1, idiot: 1, villager: 2 },
  },

  // 8 players
  {
    id: 'p8_classic',
    name: 'Làng Rừng Sâu (8 người)',
    description: 'Đội hình 8 người cân bằng với Tiên tri, Bảo vệ, Thợ săn và 2 Ma sói.',
    playerCount: 8,
    playStyle: 'classic',
    allocation: { werewolf: 2, seer: 1, bodyguard: 1, hunter: 1, mayor: 1, villager: 2 },
  },
  {
    id: 'p8_tactical',
    name: 'Bầy Sói Hung Hãn (8 người)',
    description: 'Sói con kéo theo 2 mạng khi chết, đối trọng bởi Thầy tu và Tiên tri tập sự.',
    playerCount: 8,
    playStyle: 'tactical',
    allocation: { werewolf: 1, wolf_cub: 1, seer: 1, apprentice_seer: 1, priest: 1, villager: 3 },
  },

  // 9 players
  {
    id: 'p9_classic',
    name: 'Trăng Tròn Ngôi Làng (9 người)',
    description: 'Cân bằng 2 Sói + Kẻ phản bội đấu Tiên tri, Phù thủy và Hội Sinh đôi.',
    playerCount: 9,
    playStyle: 'classic',
    allocation: { werewolf: 2, minion: 1, seer: 1, witch: 1, mason: 2, villager: 2 },
  },

  // 10 players
  {
    id: 'p10_tactical',
    name: 'Chiến Tuyến Đêm Dài (10 người)',
    description: '3 Sói hợp lực đối đầu bộ tứ Tiên tri, Bảo vệ, Phù thủy và Thợ săn.',
    playerCount: 10,
    playStyle: 'tactical',
    allocation: {
      werewolf: 2,
      wolf_cub: 1,
      seer: 1,
      bodyguard: 1,
      witch: 1,
      hunter: 1,
      tough_guy: 1,
      villager: 2,
    },
  },

  // 12 players
  {
    id: 'p12_chaos',
    name: 'Đại Hội Sói Trắng (12 người)',
    description: 'Đội hình đông người với đầy đủ Tiên tri, Pháp sư sói, Người phù phép và Phe thứ ba.',
    playerCount: 12,
    playStyle: 'chaos',
    allocation: {
      werewolf: 2,
      wolf_cub: 1,
      sorceress: 1,
      seer: 1,
      apprentice_seer: 1,
      bodyguard: 1,
      witch: 1,
      spellcaster: 1,
      tanner: 1,
      villager: 2,
    },
  },
];
