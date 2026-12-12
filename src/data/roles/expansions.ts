import type { Expansion, Faction, RoleDefinition } from '@/domain/types';

const SRC = 'thuthuatchoi.com (Bản mở rộng - Phase 7)';

function makeExpansionRole(params: {
  id: string;
  name: string;
  englishName: string;
  expansion: Expansion;
  faction: Faction;
  balanceScore: number | null;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  seerPerceivedAsWolf?: boolean;
}): RoleDefinition {
  return {
    id: params.id,
    name: params.name,
    englishName: params.englishName,
    expansion: params.expansion,
    faction: params.faction,
    balanceScore: params.balanceScore,
    quantity: 1,
    description: params.description,
    difficulty: params.difficulty,
    abilities: [],
    winConditions: [
      {
        type:
          params.faction === 'werewolf'
            ? 'WOLF_CONTROL'
            : params.faction === 'villager'
              ? 'ELIMINATE_WOLVES'
              : 'CUSTOM',
        description: 'Theo luật bản mở rộng (sẽ hỗ trợ thực thi ở Phase 7).',
      },
    ],
    dependencies: [],
    conflicts: [],
    synergies: [],
    counters: [],
    narration: {
      promptTitle: params.name,
      promptInstruction: 'Vai trò thuộc bản mở rộng, hỗ trợ tra cứu đầy đủ và dự kiến mở logic ở Phase 7.',
    },
    supported: false,
    ruleSource: SRC,
    seerPerceivedAsWolf: params.seerPerceivedAsWolf ?? params.faction === 'werewolf',
    recognitionGroup: params.faction === 'werewolf' ? 'wolf_pack' : 'none',
    canParticipateInWolfAttack: params.faction === 'werewolf',
  };
}

export const EXPANSION_ROLES: RoleDefinition[] = [
  // Wolf Pack (6)
  makeExpansionRole({
    id: 'big_bad_wolf',
    name: 'Sói đại ca',
    englishName: 'Big Bad Wolf',
    expansion: 'wolf_pack',
    faction: 'werewolf',
    balanceScore: -9,
    description:
      'Thức dậy cùng Sói. Khi còn sống, bầy Sói có thể giết 2 người ngồi cạnh nhau mỗi đêm. Các Sói khác không biết ai là Sói đại ca.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'dire_wolf',
    name: 'Sói tuyết',
    englishName: 'Dire Wolf',
    expansion: 'wolf_pack',
    faction: 'werewolf',
    balanceScore: -4,
    description:
      'Đêm đầu tiên chọn một người làm bạn đồng hành. Nếu người đó chết, Sói tuyết cũng chết theo.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'fruit_wolf',
    name: 'Sói ăn chay',
    englishName: 'Fruit Wolf',
    expansion: 'wolf_pack',
    faction: 'werewolf',
    balanceScore: null,
    description:
      'Thức dậy cùng các Sói khác. Nếu là Sói cuối cùng còn lại, sẽ không chọn giết người nào vào ban đêm.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'fang_face',
    name: 'Nanh sói',
    englishName: 'Fang Face',
    expansion: 'wolf_pack',
    faction: 'werewolf',
    balanceScore: null,
    description:
      'Đêm đầu tiên thức dậy cùng Sói. Ngủ suốt các đêm sau khi vẫn còn Sói khác sống sót, chỉ hành động khi chỉ còn mình Nanh sói.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'wolverine',
    name: 'Chó sói',
    englishName: 'Wolverine',
    expansion: 'wolf_pack',
    faction: 'werewolf',
    balanceScore: null,
    description:
      'Thức dậy cùng Sói. Nếu là Sói ngồi gần nạn nhân nhất, mọi người sẽ nghe thấy tiếng kim loại chạm vào nhau.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'virginia_woolf',
    name: 'Virginia Woolf',
    englishName: 'Virginia Woolf',
    expansion: 'wolf_pack',
    faction: 'villager',
    balanceScore: null,
    description:
      'Đêm đầu chọn một người chơi trở thành người sợ cô ấy. Nếu Virginia Woolf chết, người bị chỉ định cũng chết theo.',
    difficulty: 3,
  }),

  // Hunting Party (6)
  makeExpansionRole({
    id: 'alpha_wolf',
    name: 'Sói Alpha',
    englishName: 'Alpha Wolf',
    expansion: 'hunting_party',
    faction: 'werewolf',
    balanceScore: null,
    description:
      'Một lần trong trận sau cái chết của một Sói vào ban ngày, có thể biến mục tiêu của bầy Sói thành Ma sói thay vì giết.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'mystic_seeker',
    name: 'Tiên tri Huyền bí',
    englishName: 'Mystic Seer',
    expansion: 'hunting_party',
    faction: 'villager',
    balanceScore: null,
    description:
      'Mỗi đêm thức dậy chọn một người chơi và được biết chính xác vai trò cụ thể của người đó.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'mad_bomber',
    name: 'Kẻ đánh bom',
    englishName: 'Mad Bomber',
    expansion: 'hunting_party',
    faction: 'villager',
    balanceScore: -2,
    description:
      'Nếu bị loại, hai người chơi còn sống ngồi ngay bên trái và bên phải Kẻ đánh bom cũng sẽ bị loại theo.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'revealer',
    name: 'Kẻ khám phá',
    englishName: 'Revealer',
    expansion: 'hunting_party',
    faction: 'villager',
    balanceScore: null,
    description:
      'Mỗi đêm chỉ vào một người chơi. Nếu là Ma sói thì người đó chết; nếu không phải Ma sói thì Kẻ khám phá tự chết.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'huntress',
    name: 'Nữ Thợ săn',
    englishName: 'Huntress',
    expansion: 'hunting_party',
    faction: 'villager',
    balanceScore: 3,
    description: 'Thuộc phe Dân làng. Một lần duy nhất trong ván có thể chỉ định giết một người chơi vào ban đêm.',
    difficulty: 2,
  }),
  makeExpansionRole({
    id: 'mentalist',
    name: 'Nhà tinh thần học',
    englishName: 'Mentalist',
    expansion: 'hunting_party',
    faction: 'villager',
    balanceScore: 6,
    description: 'Mỗi đêm chỉ định hai người chơi để biết họ có thuộc cùng một phe hay không.',
    difficulty: 3,
  }),

  // Urban Legends (6)
  makeExpansionRole({
    id: 'sasquatch',
    name: 'Chân to',
    englishName: 'Sasquatch',
    expansion: 'urban_legends',
    faction: 'villager',
    balanceScore: null,
    description:
      'Thuộc phe Dân làng nhưng Tiên tri soi ra Sói. Nếu một ngày không có ai bị treo cổ, Chân to nổi giận chuyển sang phe Sói.',
    difficulty: 4,
    seerPerceivedAsWolf: true,
  }),
  makeExpansionRole({
    id: 'nostradamus',
    name: 'Nhà Tiên Tri Nostradamus',
    englishName: 'Nostradamus',
    expansion: 'urban_legends',
    faction: 'third_party',
    balanceScore: null,
    description:
      'Đêm đầu dự đoán phe chiến thắng. Nếu sống sót đến cuối trận và phe đã dự đoán thắng thì Nostradamus thắng.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'bloody_mary',
    name: 'Bloody Mary',
    englishName: 'Bloody Mary',
    expansion: 'urban_legends',
    faction: 'villager',
    balanceScore: null,
    description:
      'Nếu bị giết, mỗi đêm sau có quyền giết dần từng thành viên của phe đã giết mình và thắng nếu phe đó thua.',
    difficulty: 5,
  }),
  makeExpansionRole({
    id: 'leprechaun',
    name: 'Yêu Tinh',
    englishName: 'Leprechaun',
    expansion: 'urban_legends',
    faction: 'villager',
    balanceScore: null,
    description:
      'Mỗi đêm biết nạn nhân Sói và có thể chuyển hướng đòn cắn sang người ngồi ngay bên trái hoặc bên phải nạn nhân.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'chupacabra',
    name: 'Chupacabra',
    englishName: 'Chupacabra',
    expansion: 'urban_legends',
    faction: 'third_party',
    balanceScore: null,
    description:
      'Mỗi đêm chọn 1 người; nếu là Ma sói thì người đó chết. Khi toàn bộ Ma sói chết, có thể săn các phe khác.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'wolf_man',
    name: 'Người sói',
    englishName: 'Wolf-man',
    expansion: 'urban_legends',
    faction: 'werewolf',
    balanceScore: null,
    description: 'Thuộc phe Ma sói và đi săn cùng Sói, nhưng Tiên tri khi soi vào sẽ nhận kết quả là Dân làng.',
    difficulty: 3,
    seerPerceivedAsWolf: false,
  }),

  // Night Terrors (6)
  makeExpansionRole({
    id: 'beholder',
    name: 'Beholder',
    englishName: 'Beholder',
    expansion: 'night_terrors',
    faction: 'villager',
    balanceScore: null,
    description: 'Đêm đầu tiên thức dậy để biết chính xác ai là Tiên tri trong làng.',
    difficulty: 2,
  }),
  makeExpansionRole({
    id: 'count',
    name: 'Bá Tước',
    englishName: 'Count',
    expansion: 'night_terrors',
    faction: 'villager',
    balanceScore: null,
    description: 'Đêm đầu tiên được biết số lượng Ma sói ở mỗi nửa vòng tròn ngôi làng.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'insomniac',
    name: 'Kẻ Mất Ngủ',
    englishName: 'Insomniac',
    expansion: 'night_terrors',
    faction: 'villager',
    balanceScore: null,
    description:
      'Mỗi đêm được biết ít nhất một trong hai người ngồi kề còn sống có thức dậy hành động vào ban đêm hay không.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'the_thing',
    name: 'The Thing',
    englishName: 'The Thing',
    expansion: 'night_terrors',
    faction: 'villager',
    balanceScore: null,
    description: 'Mỗi đêm thức dậy chạm vào một người ngồi ngay bên cạnh mình để ra tín hiệu.',
    difficulty: 2,
  }),
  makeExpansionRole({
    id: 'dream_wolf',
    name: 'Sói Chiêm Bao',
    englishName: 'Dreamwolf',
    expansion: 'night_terrors',
    faction: 'werewolf',
    balanceScore: null,
    description: 'Không thức dậy cùng bầy Sói cho đến khi có một Ma sói bị giết.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'bogeyman',
    name: 'Ông Kẹ',
    englishName: 'Bogeyman',
    expansion: 'night_terrors',
    faction: 'third_party',
    balanceScore: null,
    description:
      'Thay thế Sói chọn nạn nhân nếu Sói quá giờ; thắng khi tất cả người chơi có kỹ năng thức dậy ban đêm bị loại.',
    difficulty: 5,
  }),

  // Classic Movie Monster (6)
  makeExpansionRole({
    id: 'frankensteins_monster',
    name: "Frankenstein's Monster",
    englishName: "Frankenstein's Monster",
    expansion: 'classic_movie_monster',
    faction: 'villager',
    balanceScore: null,
    description: 'Tích lũy và kế thừa năng lực của những người chơi có kỹ năng đặc biệt sau khi họ chết.',
    difficulty: 5,
  }),
  makeExpansionRole({
    id: 'the_blob',
    name: 'Chất nhầy',
    englishName: 'The Blob',
    expansion: 'classic_movie_monster',
    faction: 'third_party',
    balanceScore: null,
    description:
      'Mỗi đêm xâm lấn thêm một người ngồi bên tay phải; thắng khi toàn bộ người chơi còn sống đều bị xâm lấn.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'zombie',
    name: 'Zombie',
    englishName: 'Zombie',
    expansion: 'classic_movie_monster',
    faction: 'third_party',
    balanceScore: null,
    description:
      'Mỗi đêm ăn não một người khiến người đó mất quyền bỏ phiếu; thắng khi mọi người còn sống đều mất quyền bỏ phiếu.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'dracula',
    name: 'Bá Tước Dracula',
    englishName: 'Dracula',
    expansion: 'classic_movie_monster',
    faction: 'third_party',
    balanceScore: null,
    description: 'Mỗi đêm chọn một người làm vợ; thắng nếu có đủ 3 người vợ còn sống sau một chu kỳ ngày đêm.',
    difficulty: 4,
  }),
  makeExpansionRole({
    id: 'the_mummy',
    name: 'Xác ướp',
    englishName: 'The Mummy',
    expansion: 'classic_movie_monster',
    faction: 'villager',
    balanceScore: null,
    description: 'Mỗi đêm chọn một người chơi để buộc phiếu biểu quyết ngày hôm sau của họ đi theo phiếu Xác ướp.',
    difficulty: 3,
  }),
  makeExpansionRole({
    id: 'teen_wolf',
    name: 'Sói Tuổi Teen',
    englishName: 'Teen Wolf',
    expansion: 'classic_movie_monster',
    faction: 'werewolf',
    balanceScore: null,
    description:
      'Thức dậy cùng Sói mỗi đêm; mỗi ngày phải nói từ khóa "Ma sói" một lần nếu không sẽ bị loại.',
    difficulty: 3,
  }),
];
