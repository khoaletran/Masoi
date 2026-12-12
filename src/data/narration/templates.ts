import type { NarrationStyle } from '@/domain/types';

export type NarrationEventKey =
  | 'GAME_START'
  | 'NIGHT_FALL'
  | 'PLAYER_TURN'
  | 'TURN_COMPLETE'
  | 'DAWN_PEACEFUL'
  | 'DAWN_SINGLE_DEATH'
  | 'DAWN_MULTI_DEATH'
  | 'DISCUSSION_START'
  | 'VOTING_START'
  | 'VOTE_TIE'
  | 'EXECUTION'
  | 'NO_EXECUTION'
  | 'PRINCE_IMMUNITY'
  | 'GAME_OVER';

export interface NarrationContext {
  nightNumber?: number;
  dayNumber?: number;
  playerName?: string;
  deadNames?: string[];
  winnerTitle?: string;
}

const TEMPLATES: Record<NarrationStyle, Record<NarrationEventKey, string[]>> = {
  horror: {
    GAME_START: [
      'Màn sương lạnh buốt phủ xuống ngôi làng cổ. Trong số những gương mặt quen thuộc, có kẻ đang giấu nanh vuốt.',
    ],
    NIGHT_FALL: [
      'Đêm thứ {night} buông xuống. Tất cả hãy nhắm mắt lại, lắng nghe bước chân rình rập ngoài khung cửa.',
    ],
    PLAYER_TURN: [
      'Mời {player} nhận lấy điện thoại và thực hiện nghi thức trong bóng tối.',
    ],
    TURN_COMPLETE: [
      'Lượt đã khép lại. Đặt máy úp xuống bàn và giữ im lặng tuyệt đối.',
    ],
    DAWN_PEACEFUL: [
      'Bình minh ngày {day} ló rạng trong tĩnh lặng. Đêm qua không có máu đổ trên tuyết.',
    ],
    DAWN_SINGLE_DEATH: [
      'Tiếng quạ réo vang đầu ngày {day}. Dân làng bàng hoàng phát hiện {dead} đã ra đi mãi mãi.',
    ],
    DAWN_MULTI_DEATH: [
      'Bình minh ngày {day} nhuốm màu tang tóc. Những cái tên không còn trở lại: {dead}.',
    ],
    DISCUSSION_START: [
      'Phiên họp sinh tử ngày {day} bắt đầu. Ai đang nói dối giữa vòng tròn này?',
    ],
    VOTING_START: [
      'Thời khắc phán xét đã điểm. Hãy chỉ ra kẻ đáng bị đưa lên giá treo cổ.',
    ],
    VOTE_TIE: [
      'Lá phiếu chia đôi trong nghi hoặc. Ngôi làng buộc phải cân nhắc lại.',
    ],
    EXECUTION: [
      'Ngọn đuốc bùng cháy. Ngôi làng đã đưa {player} rời khỏi cuộc chơi.',
    ],
    NO_EXECUTION: [
      'Hôm nay không có ai bị treo cổ. Bóng đêm lại sắp kéo về.',
    ],
    PRINCE_IMMUNITY: [
      '{player} giơ cao ấn tín Hoàng tử trước đám đông! Án treo cổ lập tức bị hủy bỏ.',
    ],
    GAME_OVER: [
      'Màn đêm tan biến. Kết cục đã ngã ngũ: {winner}',
    ],
  },
  fairytale: {
    GAME_START: [
      'Ngày xửa ngày xưa tại thị trấn bên bìa rừng thông, lời nguyền hóa sói bỗng thức giấc.',
    ],
    NIGHT_FALL: [
      'Chuông đồng hồ điểm giờ Tý của đêm thứ {night}. Cả thị trấn chìm vào giấc ngủ sâu.',
    ],
    PLAYER_TURN: [
      'Đến lượt {player} bước ra dưới ánh trăng và cầm lấy chiếc máy.',
    ],
    TURN_COMPLETE: [
      'Nhiệm vụ đã xong. Hãy trao máy lại vào vòng tròn và nhắm mắt.',
    ],
    DAWN_PEACEFUL: [
      'Ánh nắng mai ngày {day} ấm áp lạ thường. Mọi cư dân đều bình an vô sự.',
    ],
    DAWN_SINGLE_DEATH: [
      'Sáng ngày {day}, ngôi nhà của {dead} cửa đóng then cài lạnh lẽo. Một người đã mất tích.',
    ],
    DAWN_MULTI_DEATH: [
      'Cơn bão đêm qua để lại nỗi buồn lớn cho ngày {day}. Chúng ta đã mất {dead}.',
    ],
    DISCUSSION_START: [
      'Mọi người tụ họp bên quảng trường ngày {day} để cùng tìm ra sự thật.',
    ],
    VOTING_START: [
      'Đã đến lúc đưa ra quyết định chung của cả thị trấn.',
    ],
    VOTE_TIE: [
      'Ý kiến đang giằng co ngang tài ngang sức. Mời mọi người bỏ phiếu lại.',
    ],
    EXECUTION: [
      'Thị trấn đã chọn {player} để trục xuất khỏi câu chuyện hôm nay.',
    ],
    NO_EXECUTION: [
      'Lòng nhân từ giữ lại tất cả. Không có ai bị loại trong ngày hôm nay.',
    ],
    PRINCE_IMMUNITY: [
      'Khoan đã! {player} chính là Hoàng tử của vương quốc. Mọi người mau trở về nhà đi ngủ!',
    ],
    GAME_OVER: [
      'Trang cuối cuốn sách đã khép lại: {winner}',
    ],
  },
  vietnamese_village: {
    GAME_START: [
      'Tiếng trống đình làng vang lên báo hiệu điềm gở. Giữa lũy tre xanh đã có bóng sói ẩn mình.',
    ],
    NIGHT_FALL: [
      'Canh ba đêm thứ {night} đã điểm. Bà con cô bác đóng chặt cửa, ai nấy đều đi ngủ.',
    ],
    PLAYER_TURN: [
      'Mời {player} thức dậy xử lý công việc kín đáo rồi trả lại máy.',
    ],
    TURN_COMPLETE: [
      'Đã xong xuôi. Mời bạn nhắm mắt và chuyển máy sang người tiếp theo.',
    ],
    DAWN_PEACEFUL: [
      'Gà gáy sáng ngày {day} rộn ràng. Đêm qua cả làng bình an vô sự.',
    ],
    DAWN_SINGLE_DEATH: [
      'Sáng ngày {day}, cả xóm bàng hoàng hay tin {dead} đã không qua khỏi đêm qua.',
    ],
    DAWN_MULTI_DEATH: [
      'Tang thương bao trùm đầu ngày {day}. Làng ta vừa mất đi {dead}.',
    ],
    DISCUSSION_START: [
      'Họp đình ngày {day} bắt đầu! Bà con hãy bình tĩnh đối chất tìm ra kẻ gian.',
    ],
    VOTING_START: [
      'Cả làng chuẩn bị giơ tay biểu quyết phân định trắng đen.',
    ],
    VOTE_TIE: [
      'Số phiếu ngang bằng nhau, chưa thể định đoạt. Mời làng bỏ phiếu lại.',
    ],
    EXECUTION: [
      'Theo quyết định của hội đồng làng, {player} phải rời cuộc chơi.',
    ],
    NO_EXECUTION: [
      'Chưa đủ chứng cứ kết tội ai, cả làng giải tán chờ đêm xuống.',
    ],
    PRINCE_IMMUNITY: [
      '{player} trình chiếu chỉ Hoàng tử trước sân đình! Cuộc họp lập tức kết thúc.',
    ],
    GAME_OVER: [
      'Trống hội tan trường! Kết quả chung cuộc: {winner}',
    ],
  },
  humorous: {
    GAME_START: [
      'Chào mừng đến với ngôi làng ít người nhưng nhiều drama. Giữ chặt lá bài kẻo lộ nét mặt nhé!',
    ],
    NIGHT_FALL: [
      'Đêm thứ {night} tới rồi. Tắt chế độ nói dối, nhắm mắt ngủ ngoan nào mọi người.',
    ],
    PLAYER_TURN: [
      'Mời {player} nhận máy làm việc mờ ám một cách thật tự nhiên.',
    ],
    TURN_COMPLETE: [
      'Chốt đơn! Đừng cười tủm tỉm kẻo hàng xóm nghi ngờ nhé.',
    ],
    DAWN_PEACEFUL: [
      'Ngày {day} quá êm đềm, Sói đêm qua chắc đi ăn kiêng rồi.',
    ],
    DAWN_SINGLE_DEATH: [
      'Tin buồn sáng ngày {day}: {dead} đã chính thức gia nhập hội khán giả.',
    ],
    DAWN_MULTI_DEATH: [
      'Sáng ngày {day} quá căng thẳng! Các bạn vừa chia tay sớm: {dead}.',
    ],
    DISCUSSION_START: [
      'Ngày {day} mở mic! Bắt đầu màn đấu khẩu và chỉ tay năm ngón.',
    ],
    VOTING_START: [
      'Hết giờ cãi vã, tới lúc bấm nút chọn người lên thớt!',
    ],
    VOTE_TIE: [
      'Hai bên cân kèo quá! Mời bỏ phiếu lại cho rõ ràng.',
    ],
    EXECUTION: [
      'Chúc mừng {player} đã nhận vé xem trận đấu từ hàng ghế VIP.',
    ],
    NO_EXECUTION: [
      'Hòa bình lập lại tạm thời, không ai bị treo cổ hôm nay.',
    ],
    PRINCE_IMMUNITY: [
      'Bất ngờ chưa? {player} là Hoàng tử! Mời cả làng đi ngủ ngay lập tức.',
    ],
    GAME_OVER: [
      'Hạ màn rồi bà con ơi! {winner}',
    ],
  },
  concise: {
    GAME_START: ['Ván đấu bắt đầu.'],
    NIGHT_FALL: ['Đêm {night}. Mọi người nhắm mắt.'],
    PLAYER_TURN: ['Đến lượt {player}.'],
    TURN_COMPLETE: ['Đã xong. Chuyển máy tiếp theo.'],
    DAWN_PEACEFUL: ['Ngày {day}: Không có ai chết đêm qua.'],
    DAWN_SINGLE_DEATH: ['Ngày {day}: {dead} đã chết.'],
    DAWN_MULTI_DEATH: ['Ngày {day}: {dead} đã chết.'],
    DISCUSSION_START: ['Thảo luận ngày {day} bắt đầu.'],
    VOTING_START: ['Bắt đầu bỏ phiếu treo cổ.'],
    VOTE_TIE: ['Hòa phiếu. Bỏ phiếu lại.'],
    EXECUTION: ['{player} bị treo cổ.'],
    NO_EXECUTION: ['Không có ai bị treo cổ.'],
    PRINCE_IMMUNITY: ['{player} là Hoàng tử nên miễn treo cổ. Chuyển sang đêm.'],
    GAME_OVER: ['Kết thúc trận: {winner}'],
  },
};

export function renderNarrationLine(
  style: NarrationStyle,
  key: NarrationEventKey,
  ctx: NarrationContext = {},
  seedOffset: number = 0,
): string {
  const pool = TEMPLATES[style][key];
  const raw = pool[Math.abs(seedOffset) % pool.length] ?? pool[0] ?? '';
  return raw
    .replaceAll('{night}', String(ctx.nightNumber ?? 1))
    .replaceAll('{day}', String(ctx.dayNumber ?? 1))
    .replaceAll('{player}', ctx.playerName ?? 'Người chơi')
    .replaceAll('{dead}', (ctx.deadNames ?? []).join(', '))
    .replaceAll('{winner}', ctx.winnerTitle ?? '');
}
