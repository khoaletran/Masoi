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
      'Ngọn gió bấc rít qua khe cửa gỗ mục nát... Đêm nay, bóng tối đã chọn nơi này làm bàn tiệc.',
      'Tiếng chuông nhà thờ gõ nhịp chậm rãi rồi lịm hẳn. Một kẻ mang lốt người vừa bước vào vòng tròn của chúng ta.',
      'Ánh lửa lò sưởi hắt bóng dài lên vách đá lạnh lẽo. Hãy nhìn kỹ người bên cạnh... trước khi ngọn nến vụt tắt.',
    ],
    NIGHT_FALL: [
      'Đêm thứ {night} buông xuống. Tất cả hãy nhắm mắt lại, lắng nghe bước chân rình rập ngoài khung cửa.',
      'Bóng tối đặc quánh nuốt chửng ngôi làng trong đêm thứ {night}... Xin mời mọi người khép mắt, đừng quay đầu trước bất kỳ tiếng động nào.',
      'Canh khuya đêm thứ {night} đã điểm. Sương mù tràn qua bậc thềm, và những bí mật đẫm máu bắt đầu cựa mình.',
      'Đêm thứ {night} kéo về cùng cái lạnh thấu xương. Hãy nhắm mắt lại... hơi thở của tử thần đang lướt qua từng người.',
    ],
    PLAYER_TURN: [
      'Mời {player} nhận lấy điện thoại và thực hiện nghi thức trong bóng tối.',
      'Bóng đêm gọi tên {player}... Hãy cầm lấy thiết bị và hành động thật khẽ khàng.',
      'Đến lượt {player} mở mắt giữa màn sương. Đừng để tiếng tim đập làm lộ bước chân của bạn.',
      'Mời {player} bước ra khỏi sự im lặng, thực hiện quyết định của mình rồi trả lại bóng tối.',
    ],
    TURN_COMPLETE: [
      'Lượt đã khép lại. Đặt máy úp xuống bàn và giữ im lặng tuyệt đối.',
      'Dấu vết đã được xóa nhòa... Hãy nhắm mắt lại và để màn đêm tiếp tục.',
      'Nghi thức hoàn tất. Trả máy về vị trí cũ và thu mình vào giấc ngủ lạnh lẽo.',
      'Xong xuôi rồi. Giữ nguyên nét mặt bình thản... bóng tối vẫn đang lắng nghe.',
    ],
    DAWN_PEACEFUL: [
      'Bình minh ngày {day} ló rạng trong tĩnh lặng. Đêm qua không có máu đổ trên tuyết.',
      'Ánh sáng nhợt nhạt của ngày {day} tràn qua khung cửa. Kỳ lạ thay... đêm qua tử thần đã ra về tay trắng.',
      'Ngày {day} bắt đầu mà không có tiếng gào thét nào vang lên. Nhưng bóng tối chỉ tạm lùi bước, chưa hề biến mất.',
      'Sương tan trên mái ngói ngày {day}, mọi cánh cửa đều mở ra bình an. Kẻ săn mồi hẳn đang chờ cơ hội khác.',
    ],
    DAWN_SINGLE_DEATH: [
      'Tiếng quạ réo vang đầu ngày {day}. Dân làng bàng hoàng phát hiện {dead} đã ra đi mãi mãi.',
      'Bình minh ngày {day} lạnh ngắt. Cánh cửa nhà {dead} hé mở, ngọn đèn dầu đã cạn... và chủ nhân không còn tỉnh dậy nữa.',
      'Ánh nắng ngày {day} chiếu lên một khung cảnh rợn người. Ngôi làng vừa mất đi {dead} trong đêm tối.',
      'Ngày {day} mở đầu bằng sự im lặng đến nghẹt thở. Bên thềm nhà chỉ còn lại dấu vết lạnh lẽo của {dead}.',
    ],
    DAWN_MULTI_DEATH: [
      'Bình minh ngày {day} nhuốm màu tang tóc. Những cái tên không còn trở lại: {dead}.',
      'Tiếng chuông báo tử ngân dài trong sương sớm ngày {day}. Ngôi làng cùng lúc mất đi {dead}.',
      'Ngày {day} hiện ra như một cơn ác mộng có thật. Đêm qua bóng tối đã cướp đi {dead}.',
      'Mặt trời ngày {day} không đủ sức xua tan hơi lạnh tử khí. Những người vĩnh viễn nằm lại sau đêm qua: {dead}.',
    ],
    DISCUSSION_START: [
      'Phiên họp sinh tử ngày {day} bắt đầu. Ai đang nói dối giữa vòng tròn này?',
      'Ngày {day} đã lên, và nỗi sợ hãi biến thành sự nghi kỵ. Hãy nhìn thẳng vào mắt nhau mà tìm ra kẻ phản bội.',
      'Cuộc đối chất ngày {day} mở màn. Đằng sau những lời thanh minh bình tĩnh kia, ai đang giấu bàn tay nhuốm máu?',
      'Đồng hồ sinh tử của ngày {day} bắt đầu đếm ngược. Nếu không tìm ra hung thủ, đêm nay sẽ còn người phải ngã xuống.',
    ],
    VOTING_START: [
      'Thời khắc phán xét đã điểm. Hãy chỉ ra kẻ đáng bị đưa lên giá treo cổ.',
      'Lời nói đã cạn, giờ là lúc lá phiếu định đoạt mạng sống. Ai sẽ là người phải bước lên đoạn đầu đài?',
      'Không thể chần chừ thêm nữa... Ngôi làng phải chọn ra một cái tên để hiến tế cho công lý.',
      'Ánh đuốc đã châm sẵn. Hãy giơ tay phán xét kẻ mà bạn tin rằng đang mang bộ mặt giả dối.',
    ],
    VOTE_TIE: [
      'Lá phiếu chia đôi trong nghi hoặc. Ngôi làng buộc phải cân nhắc lại.',
      'Sự hoài nghi giằng xé vòng tròn làm hai nửa ngang bằng. Hãy bỏ phiếu lại trước khi quá muộn.',
      'Chưa thể kết án khi lòng người còn chia rẽ. Mời tất cả phán xét lại một lần nữa.',
      'Cán cân sinh tử vẫn đứng yên ở vạch giữa. Đừng để kẻ thủ ác cười thầm vì sự do dự của các bạn.',
    ],
    EXECUTION: [
      'Ngọn đuốc bùng cháy. Ngôi làng đã đưa {player} rời khỏi cuộc chơi.',
      'Bản án đã được thực thi trong tiếng gió rít. {player} vĩnh viễn rời khỏi vòng tròn sinh tử.',
      'Đám đông lùi lại khi ánh lửa tắt dần... {player} đã phải trả giá bằng mạng sống của mình.',
      'Sự im lặng nặng nề bao trùm sau phán quyết. Ngôi làng vừa tiễn {player} vào bóng tối vĩnh hằng.',
    ],
    NO_EXECUTION: [
      'Hôm nay không có ai bị treo cổ. Bóng đêm lại sắp kéo về.',
      'Lòng người do dự giữ lại tất cả. Nhưng khi mặt trời lặn, kẻ săn mồi sẽ không nhân từ như vậy.',
      'Không có bản án nào được thi hành hôm nay. Ngôi làng giải tán trong nỗi bất an gặm nhấm.',
      'Giá treo cổ vẫn trống không. Cả làng nín thở chờ đợi xem đêm nay ai sẽ là nạn nhân tiếp theo.',
    ],
    PRINCE_IMMUNITY: [
      '{player} giơ cao ấn tín Hoàng tử trước đám đông! Án treo cổ lập tức bị hủy bỏ.',
      'Khoan đã! {player} rút ra huy hiệu hoàng gia sáng loáng. Đám đông sững sờ lùi bước, bản án lập tức vô hiệu.',
      'Ánh thép của ấn tín Hoàng tử trên tay {player} khiến cả vòng tròn im bặt. Mọi người buộc phải giải tán ngay lập tức.',
      'Một cú lật ngược vào phút chót! {player} mang dòng máu Hoàng tử, bản án treo cổ tan thành mây khói.',
    ],
    GAME_OVER: [
      'Màn đêm tan biến. Kết cục đã ngã ngũ: {winner}',
      'Ngọn nến cuối cùng phụt tắt, phơi bày toàn bộ sự thật. Phần thắng thuộc về: {winner}',
      'Cơn ác mộng khép lại giữa bình minh rực đỏ. Kẻ sống sót sau cùng: {winner}',
      'Bức màn bí mật đã rơi xuống. Trận chiến sinh tử chính thức gọi tên: {winner}',
    ],
  },
  detective: {
    GAME_START: [
      'Cây cầu gỗ đã gãy sập sau cơn bão. Không còn đường lui, không còn tín hiệu cầu cứu... Giữa những vị khách đêm nay, có kẻ đang mang theo một bản án.',
      'Hồ sơ vụ án chính thức mở ra. Mọi người đều có lý do để im lặng, và vài người trong số đó có động cơ để ra tay.',
      'Cánh cổng biệt thự khóa chặt từ bên trong. Trò chơi suy luận bắt đầu: đừng tin vào nụ cười, hãy tin vào những vết nứt trong lời khai.',
      'Đêm nay không có ma quỷ cổ tích... chỉ có những vỏ bọc hoàn hảo và một ván cờ tâm lý mà kẻ sơ hở sẽ phải trả giá.',
    ],
    NIGHT_FALL: [
      'Đồng hồ quả lắc điểm canh ba của đêm thứ {night}. Ánh đèn vụt tắt... Xin tất cả nhắm mắt lại, đừng quay đầu khi nghe tiếng bước chân ngoài hành lang.',
      'Đêm thứ {night} phủ xuống căn phòng kín. Mọi chứng cứ ngoại phạm đều tạm thời vô hiệu... Hãy nhắm mắt và giữ im lặng.',
      'Màn đêm thứ {night} khép lại mọi ánh nhìn. Trong bóng tối, kẻ thủ ác bắt đầu di chuyển quân cờ tiếp theo.',
      'Bóng tối của đêm thứ {night} đặc quánh như mực. Xin mời tất cả khép mắt lại... vụ án sắp bước sang trang mới.',
    ],
    PLAYER_TURN: [
      'Mời {player} nhận lấy hồ sơ mật và thực hiện bước đi của mình trong thầm lặng.',
      'Đến lượt {player} bước ra khỏi bóng tối. Hãy hành động dứt khoát và đừng để lại dấu vết.',
      'Mời {player} cầm lấy thiết bị... Mọi manh mối đều được ghi nhận, hãy cân nhắc thật kỹ.',
      'Ánh đèn pin nhỏ chỉ soi sáng một góc bàn cho {player}. Thực hiện nước đi của bạn rồi trả lại sự im lặng.',
    ],
    TURN_COMPLETE: [
      'Hồ sơ đã niêm phong. Đặt máy úp xuống và giữ nguyên nét mặt bình thản.',
      'Nước đi đã hoàn tất... Trả máy lại vòng tròn và đừng để ánh mắt tố cáo bạn.',
      'Dấu vết đã khép lại. Hãy nhắm mắt chờ đợi bình minh phơi bày hiện trường.',
      'Xong xuôi rồi. Giữ im lặng tuyệt đối... thám tử thực thụ không bao giờ để lộ cảm xúc.',
    ],
    DAWN_PEACEFUL: [
      'Bình minh ngày {day} gõ cửa. Chiếc đồng hồ vẫn tích tắc đều đặn... Đêm qua, mọi vị khách đều có mặt đầy đủ bên bàn ăn.',
      'Ánh sáng ngày {day} rọi qua ô cửa sổ. Kỳ lạ thay, kế hoạch của kẻ thủ ác đêm qua đã bị chặn đứng.',
      'Ngày {day} bắt đầu mà không có án mạng nào xảy ra. Hoặc hung thủ đã chùn tay, hoặc có người đã bảo vệ được hiện trường.',
      'Sương sớm ngày {day} tan dần, không một vết xước nào trên cánh cửa các phòng. Nhưng đừng vội tin rằng nguy hiểm đã qua.',
    ],
    DAWN_SINGLE_DEATH: [
      'Bình minh ngày {day} lạnh ngắt. Bên bàn ăn sáng thiếu mất một chiếc ghế... {dead} đã không còn tỉnh dậy sau đêm qua.',
      'Hiện trường ngày {day} mở ra trong sự bàng hoàng. Căn phòng của {dead} vẫn còn hơi ấm, nhưng chủ nhân đã vĩnh viễn im lặng.',
      'Ngày {day} bắt đầu bằng một bản báo cáo tử vong. Hung thủ đã ra tay gọn ghẽ với {dead} mà không để lại tiếng động.',
      'Trên thềm hành lang ngày {day} chỉ còn lại vài vết bùn mờ dẫn ra sảnh. {dead} là nạn nhân tiếp theo trong cuốn sổ đen.',
    ],
    DAWN_MULTI_DEATH: [
      'Ngày {day} mở đầu bằng một hiện trường không ai dám nhìn thẳng. Đêm qua không chỉ có một toan tính: {dead} đều đã im lặng mãi mãi.',
      'Bình minh ngày {day} phơi bày một chuỗi bi kịch liên hoàn. Những cái tên bị gạch khỏi danh sách sống sót: {dead}.',
      'Tiếng còi báo động vang lên đầu ngày {day}. Hung thủ hoặc đồng phạm đã ra tay tàn nhẫn với {dead}.',
      'Bàn ăn sáng ngày {day} trống đi nhiều chỗ. Cả nhóm bàng hoàng khi phát hiện {dead} đã không qua khỏi đêm qua.',
    ],
    DISCUSSION_START: [
      'Phiên đối chất ngày {day} bắt đầu. Ai là người cuối cùng rời sảnh đêm qua, và ai đang giữ một chứng cứ ngoại phạm quá hoàn hảo?',
      'Hồ sơ ngày {day} được đặt lên bàn. Hãy rà soát lại từng lời khai... kẻ nói dối luôn để lộ sơ hở ở chi tiết nhỏ nhất.',
      'Cuộc thẩm vấn ngày {day} mở màn. Đừng để những màn kịch cảm xúc đánh lạc hướng lý trí của bạn.',
      'Ánh mắt né tránh và những khoảng lặng bất thường... Phiên điều tra ngày {day} bắt đầu, hãy chỉ ra điểm phi lý!',
    ],
    VOTING_START: [
      'Thời khắc kết luận điều tra đã điểm. Hãy bỏ lá phiếu chỉ ra nghi phạm số một.',
      'Mọi giả thuyết đã được đặt lên bàn cân. Đã đến lúc hội đồng đưa ra phán quyết cuối cùng.',
      'Lập luận đã đủ, giờ là lúc định tội. Hãy chọn ra kẻ mà bằng chứng đang chống lại họ nhiều nhất.',
      'Cánh cửa phòng xử mở ra. Lá phiếu của bạn sẽ quyết định ai là kẻ phải rời khỏi cuộc điều tra này.',
    ],
    VOTE_TIE: [
      'Hai bản cáo buộc giằng co ngang sức. Kẻ thủ ác hẳn đang mỉm cười trong đám đông... Mời bỏ phiếu lại.',
      'Bằng chứng chia làm hai ngả bất phân thắng bại. Hội đồng buộc phải cân nhắc và bỏ phiếu lại.',
      'Số phiếu cân bằng tuyệt đối. Chưa thể vội vàng kết án khi nghi vấn vẫn chia đôi.',
      'Sự do dự đang bảo vệ kẻ có tội. Xin mời mọi người bỏ phiếu lại để làm rõ trắng đen.',
    ],
    EXECUTION: [
      'Bản án đã được đóng dấu. {player} bị áp giải khỏi vòng tròn, mang theo bí mật của mình xuống mồ.',
      'Ánh đèn chiếu thẳng vào {player}. Hội đồng đã kết luận và đưa cái tên này rời khỏi vụ án.',
      'Chiếc còng số tám khép lại. {player} chính thức bị loại khỏi cuộc chơi... nhưng liệu đây có phải hung thủ thật sự?',
      'Phán quyết đã có hiệu lực. {player} bước ra khỏi ánh sáng, để lại câu hỏi lớn cho những người ở lại.',
    ],
    NO_EXECUTION: [
      'Chưa đủ chứng cứ buộc tội ai. Phiên tòa tạm hoãn, nhưng bóng đêm ngoài kia đang áp sát trở lại.',
      'Không có bản án nào được ký hôm nay. Kẻ thủ ác vẫn đang ngồi bình thản ngay giữa căn phòng này.',
      'Hội đồng quyết định giữ nguyên hiện trạng. Hãy cẩn trọng... đêm nay có thể sẽ là đêm cuối cùng của một ai đó.',
      'Sự thiếu quyết đoán khiến mọi nghi phạm đều thoát án hôm nay. Trò chơi tâm lý sẽ còn tiếp diễn trong bóng tối.',
    ],
    PRINCE_IMMUNITY: [
      'Khoan đã! {player} đặt lên bàn bức mật thư Hoàng gia có dấu sáp đỏ! Lệnh miễn trừ có hiệu lực, phiên tòa lập tức giải tán.',
      'Bất ngờ lớn nhất của vụ án! {player} trưng ra ấn tín Hoàng tử, toàn bộ cáo buộc lập tức bị bác bỏ.',
      '{player} lật ngửa quân bài tẩy: thân phận Hoàng tử được xác nhận! Mọi người mau trở về phòng trước khi đêm xuống.',
      'Hồ sơ miễn trừ của Hoàng tử {player} khiến cả hội đồng sững sờ. Án treo cổ bị hủy bỏ ngay tại chỗ!',
    ],
    GAME_OVER: [
      'Trang cuối hồ sơ vụ án đã khép lại. Sự thật được phơi bày: {winner}',
      'Bí mật sau lớp sương mù cuối cùng đã được giải mã. Phần thắng thuộc về: {winner}',
      'Vụ án khép lại với một cái kết không thể đảo ngược. Chiến thắng gọi tên: {winner}',
      'Mọi chiếc mặt nạ đều đã rơi xuống sàn. Kết cục chung cuộc của ván cờ: {winner}',
    ],
  },
  fairytale: {
    GAME_START: [
      'Ngày xửa ngày xưa tại thị trấn bên bìa rừng thông, lời nguyền hóa sói bỗng thức giấc.',
      'Dưới ánh trăng bạc của vương quốc cổ tích, một lời thì thầm kỳ lạ lan khắp các mái nhà gỗ.',
      'Trang sách cũ vừa tự lật mở trong gió đêm... Giữa những cư dân hiền lành đã xuất hiện bóng dáng sói xám.',
      'Tiếng sáo từ khu rừng cấm bỗng im bặt. Câu chuyện về niềm tin và sự phản bội chính thức bắt đầu.',
    ],
    NIGHT_FALL: [
      'Chuông đồng hồ điểm giờ Tý của đêm thứ {night}. Cả thị trấn chìm vào giấc ngủ sâu.',
      'Bức màn sao đêm thứ {night} buông xuống rừng thông. Mọi người hãy nhắm mắt lại và giữ yên lặng.',
      'Đêm thứ {night} ghé thăm với làn gió mang theo phép thuật lẫn hiểm nguy... Xin mời tất cả khép mắt.',
      'Ánh trăng đêm thứ {night} soi dịu dàng lên từng ô cửa, nhưng dưới tán cây vẫn có những cái bóng đang thức.',
    ],
    PLAYER_TURN: [
      'Đến lượt {player} bước ra dưới ánh trăng và cầm lấy chiếc máy.',
      'Ngọn đèn lồng nhỏ dẫn lối cho {player} thức dậy thực hiện vai trò của mình.',
      'Mời {player} nhẹ nhàng mở mắt và viết tiếp trang truyện của riêng bạn.',
      'Khu rừng gọi tên {player}... Hãy cầm lấy thiết bị và hành động thật kín đáo.',
    ],
    TURN_COMPLETE: [
      'Nhiệm vụ đã xong. Hãy trao máy lại vào vòng tròn và nhắm mắt.',
      'Phép màu đã khép lại. Đặt máy xuống bàn và quay về giấc mơ yên bình.',
      'Trang truyện của bạn tạm dừng tại đây. Hãy nhắm mắt lại như chưa từng thức giấc.',
      'Xong xuôi rồi. Giữ bí mật cho riêng mình và để đêm tối tiếp tục trôi.',
    ],
    DAWN_PEACEFUL: [
      'Ánh nắng mai ngày {day} ấm áp lạ thường. Mọi cư dân đều bình an vô sự.',
      'Chim sơn ca hót vang đầu ngày {day}. Đêm qua phép lành đã che chở cho cả thị trấn.',
      'Ngày {day} mở ra với bầu trời trong xanh. Không có ai bị lạc mất trong màn đêm vừa qua.',
      'Sương mai long lanh trên thảm cỏ ngày {day}, tất cả mọi người vẫn có mặt đầy đủ bên quảng trường.',
    ],
    DAWN_SINGLE_DEATH: [
      'Sáng ngày {day}, ngôi nhà của {dead} cửa đóng then cài lạnh lẽo. Một người đã mất tích.',
      'Ánh nắng ngày {day} bỗng trở nên ảm đạm. Thị trấn bàng hoàng hay tin {dead} đã không còn ở lại.',
      'Ngày {day} bắt đầu bằng một nỗi buồn sâu thẳm. Cánh hoa bên cửa sổ nhà {dead} đã héo rũ sau đêm qua.',
      'Tiếng chuông buồn ngân vang sáng ngày {day}. Chúng ta vừa phải nói lời chia tay với {dead}.',
    ],
    DAWN_MULTI_DEATH: [
      'Cơn bão đêm qua để lại nỗi buồn lớn cho ngày {day}. Chúng ta đã mất {dead}.',
      'Bình minh ngày {day} phủ mây xám kín bầu trời. Đêm qua thị trấn cùng lúc mất đi {dead}.',
      'Ngày {day} thức dậy trong nước mắt. Những người bạn không còn trở lại bên quảng trường: {dead}.',
      'Khu rừng thông rì rào bản nhạc tiễn biệt sáng ngày {day}. Lời nguyền đêm qua đã cướp đi {dead}.',
    ],
    DISCUSSION_START: [
      'Mọi người tụ họp bên quảng trường ngày {day} để cùng tìm ra sự thật.',
      'Cuộc họp dưới gốc sồi già ngày {day} bắt đầu. Ai đang giấu chiếc mặt nạ sau nụ cười thân thiện?',
      'Nắng ngày {day} lên cao, nhưng lòng người đầy nghi ngại. Hãy lắng nghe thật kỹ để tìm ra kẻ gian.',
      'Quảng trường ngày {day} xôn xao những lời suy đoán. Sự thật thường ẩn mình sau câu chuyện tưởng chừng hợp lý nhất.',
    ],
    VOTING_START: [
      'Đã đến lúc đưa ra quyết định chung của cả thị trấn.',
      'Chiếc hộp phiếu bằng gỗ sồi đã sẵn sàng. Mời mọi người chọn ra kẻ đáng nghi nhất.',
      'Không thể để lời nguyền tiếp tục lan rộng. Hãy bỏ phiếu để bảo vệ thị trấn của chúng ta.',
      'Mặt trời sắp ngả bóng... Đã tới giờ cả thị trấn cùng đưa ra phán quyết.',
    ],
    VOTE_TIE: [
      'Ý kiến đang giằng co ngang tài ngang sức. Mời mọi người bỏ phiếu lại.',
      'Cán cân công lý vẫn chưa nghiêng về phía nào. Hãy cân nhắc lại một lần nữa.',
      'Số phiếu bằng nhau khiến quảng trường xôn xao. Mời các cư dân bỏ phiếu lại cho rõ ràng.',
      'Chưa thể chọn ra một cái tên duy nhất. Hãy lắng nghe trực giác và bỏ phiếu lại.',
    ],
    EXECUTION: [
      'Thị trấn đã chọn {player} để trục xuất khỏi câu chuyện hôm nay.',
      'Cánh cổng rừng thông khép lại sau lưng {player}. Hy vọng bình yên sẽ sớm trở về.',
      'Theo quyết định của số đông, {player} phải rời khỏi thị trấn trước khi hoàng hôn buông xuống.',
      'Cuốn sách khép lại chương của {player}. Mọi người lặng lẽ nhìn theo bước chân người ra đi.',
    ],
    NO_EXECUTION: [
      'Lòng nhân từ giữ lại tất cả. Không có ai bị loại trong ngày hôm nay.',
      'Thị trấn quyết định chưa trừng phạt ai hôm nay. Mọi người trở về nhà trong tâm trạng thấp thỏm.',
      'Không có lệnh trục xuất nào được ban ra. Bóng chiều đang buông, hãy khóa chặt cửa nhé.',
      'Sự bao dung tạm thắng nỗi sợ hãi hôm nay. Nhưng liệu đêm nay có được bình yên?',
    ],
    PRINCE_IMMUNITY: [
      'Khoan đã! {player} chính là Hoàng tử của vương quốc. Mọi người mau trở về nhà đi ngủ!',
      'Áo choàng hoàng gia tung bay! {player} là Hoàng tử thực sự, lệnh trục xuất lập tức bị thu hồi.',
      'Cả quảng trường cúi chào khi {player} giơ cao vương miện nhỏ. Phiên xét xử kết thúc ngay lập tức!',
      'Bất ngờ thay, {player} mang dòng máu Hoàng tử! Không ai được phép chạm vào người, cả thị trấn mau giải tán.',
    ],
    GAME_OVER: [
      'Trang cuối cuốn sách đã khép lại: {winner}',
      'Lời nguyền tan biến dưới ánh bình minh rực rỡ. Câu chuyện vinh danh: {winner}',
      'Khúc ca kết thúc vang lên khắp vương quốc. Người chiến thắng cuối cùng là: {winner}',
      'Màn sương cổ tích khép lại, trả lại sự thật vẹn nguyên: {winner}',
    ],
  },
  vietnamese_village: {
    GAME_START: [
      'Tiếng trống đình làng vang lên báo hiệu điềm gở. Giữa lũy tre xanh đã có bóng sói ẩn mình.',
      'Đêm rằm tháng Bảy, sương trắng phủ kín bến đò làng cổ. Đò ngang đã đứt dây, không còn đường sang sông.',
      'Ánh đèn dầu nơi sân đình chập chờn trong gió bấc. Bà con cô bác hãy giữ vững tinh thần, kẻ gian đã lọt vào xóm.',
      'Tiếng chó tru đầu ngõ báo hiệu một đêm chẳng lành. Giữa những người hàng xóm thân quen, có kẻ đang giấu nanh vuốt.',
    ],
    NIGHT_FALL: [
      'Canh ba đêm thứ {night} đã điểm. Bà con cô bác đóng chặt cửa, ai nấy đều đi ngủ.',
      'Tiếng mõ tuần đêm thứ {night} gõ nhịp chậm rãi qua từng con ngõ... Xin mời cả làng nhắm mắt giữ yên lặng.',
      'Sương mù phủ đặc sân đình trong đêm thứ {night}. Mọi người mau khép mắt lại, đừng nhìn ra ngoài khe cửa.',
      'Đêm thứ {night} buông xuống lũy tre làng. Mọi ánh đèn đều tắt lịm, chỉ còn bóng tối rình rập.',
    ],
    PLAYER_TURN: [
      'Mời {player} thức dậy xử lý công việc kín đáo rồi trả lại máy.',
      'Đến lượt {player} nhẹ bước ra hiên nhà. Hãy làm xong việc của mình thật nhanh và kín tiếng.',
      'Mời {player} nhận lấy thiết bị, giữ bình tĩnh và đừng để hàng xóm nghe thấy tiếng động.',
      'Ngọn đèn dầu nhỏ soi đường cho {player}. Thực hiện nước đi của bạn rồi quay lại giấc ngủ.',
    ],
    TURN_COMPLETE: [
      'Đã xong xuôi. Mời bạn nhắm mắt và chuyển máy sang người tiếp theo.',
      'Việc đã hoàn tất. Đặt máy úp xuống chiếu và giữ vẻ mặt bình thản như chưa có chuyện gì.',
      'Xong rồi đấy. Đóng chặt cửa lòng, nhắm mắt lại và chờ tiếng gà gáy sáng.',
      'Lượt đã khép lại. Chuyển máy nhẹ tay kẻo đánh thức người bên cạnh.',
    ],
    DAWN_PEACEFUL: [
      'Gà gáy sáng ngày {day} rộn ràng. Đêm qua cả làng bình an vô sự.',
      'Nắng sớm ngày {day} rải vàng trên mái ngói rêu phong. May thay, đêm qua chẳng có chuyện chẳng lành nào xảy ra.',
      'Sáng ngày {day} yên ả lạ thường. Bà con mở cửa chào nhau, đêm qua kẻ gian đã không thể ra tay.',
      'Khói bếp lại bay lên đầu ngày {day}. Đêm qua làng ta giữ được bình yên trọn vẹn.',
    ],
    DAWN_SINGLE_DEATH: [
      'Sáng ngày {day}, cả xóm bàng hoàng hay tin {dead} đã không qua khỏi đêm qua.',
      'Trống báo tang vang lên đầu ngày {day}. Bên hiên nhà {dead} chỉ còn lại đôi dép cũ lạnh ngắt.',
      'Sương tan đầu ngày {day}, người ta thấy cửa nhà {dead} mở toang... Một người dân làng đã vĩnh viễn ra đi.',
      'Tin dữ lan khắp đầu trên xóm dưới sáng ngày {day}. Làng ta vừa mất đi {dead} sau đêm tối.',
    ],
    DAWN_MULTI_DEATH: [
      'Tang thương bao trùm đầu ngày {day}. Làng ta vừa mất đi {dead}.',
      'Tiếng trống đình đổ dồn trong sương sớm ngày {day}. Đêm qua tai họa ập xuống khiến {dead} không còn trở lại.',
      'Ngày {day} mở đầu bằng tiếng khóc than nơi đầu ngõ. Cùng lúc, làng ta phải tiễn biệt {dead}.',
      'Bầu trời ngày {day} xám xịt một màu buồn. Đêm qua bóng tối đã cướp đi {dead}.',
    ],
    DISCUSSION_START: [
      'Họp đình ngày {day} bắt đầu! Bà con hãy bình tĩnh đối chất tìm ra kẻ gian.',
      'Chiếu hoa đã trải giữa sân đình ngày {day}. Ai nói thật, ai quanh co, xin mời cả làng cùng phân xử!',
      'Phiên họp ngày {day} nóng lên từng phút. Hãy để ý xem ai là người nãy giờ né tránh ánh mắt bà con.',
      'Trống họp làng ngày {day} đã gióng. Đừng nghe lời đường mật, hãy soi xét từng chi tiết đêm qua.',
    ],
    VOTING_START: [
      'Cả làng chuẩn bị giơ tay biểu quyết phân định trắng đen.',
      'Đã đến lúc hội đồng làng chốt hạ. Bà con hãy bỏ phiếu chọn ra kẻ phải rời khỏi xóm.',
      'Tranh luận đủ rồi, giờ là lúc theo lệ làng mà xử! Mời mọi người bỏ phiếu.',
      'Ánh mắt cả làng dồn vào hòm phiếu. Lá phiếu của bạn sẽ định đoạt số phận kẻ bị nghi.',
    ],
    VOTE_TIE: [
      'Số phiếu ngang bằng nhau, chưa thể định đoạt. Mời làng bỏ phiếu lại.',
      'Hai bên cân tài cân sức quá, hội đồng chưa thể gõ mõ kết án. Xin mời bỏ phiếu lại!',
      'Ý kiến bà con chia đôi mất rồi. Hãy cân nhắc thật kỹ và bỏ phiếu lại một lần nữa.',
      'Lá phiếu hòa nhau khiến sân đình xôn xao. Mời cả làng phân định lại cho rõ ràng.',
    ],
    EXECUTION: [
      'Theo quyết định của hội đồng làng, {player} phải rời cuộc chơi.',
      'Tiếng mõ kết án vang lên dứt khoát. {player} bị buộc rời khỏi cổng làng ngay trước khi trời tối.',
      'Lệ làng đã định, không thể đổi thay. {player} đành ngậm ngùi rời khỏi chiếu họp hôm nay.',
      'Cả xóm lặng người tiễn {player} ra khỏi lũy tre. Mong rằng quyết định này sẽ cứu được dân làng.',
    ],
    NO_EXECUTION: [
      'Chưa đủ chứng cứ kết tội ai, cả làng giải tán chờ đêm xuống.',
      'Hôm nay chưa ai phải rời làng. Bà con ai về nhà nấy, nhớ cài then cửa cho chắc chắn.',
      'Hội đồng quyết định tạm tha tất cả. Nhưng đêm nay trời lại tối, mong mọi người bình an.',
      'Không có án phạt nào được thi hành hôm nay. Cả xóm giải tán trong nỗi lo âu âm ỉ.',
    ],
    PRINCE_IMMUNITY: [
      '{player} trình chiếu chỉ Hoàng tử trước sân đình! Cuộc họp lập tức kết thúc.',
      'Khoan đã bà con ơi! {player} giơ cao sắc phong Hoàng tử, lệnh trục xuất lập tức được bãi bỏ.',
      'Cả sân đình sững sờ khi thấy ấn tín Hoàng tử trên tay {player}. Mọi người mau giải tán về nhà nghỉ ngơi!',
      'Một phen hú vía! {player} chính là Hoàng tử vi hành, hội đồng lập tức hủy bỏ bản án.',
    ],
    GAME_OVER: [
      'Trống hội tan trường! Kết quả chung cuộc: {winner}',
      'Sương tan nắng lên, mọi chuyện đã rõ như ban ngày. Phần thắng thuộc về: {winner}',
      'Hồi trống kết thúc vang khắp lũy tre xanh. Vinh quang gọi tên: {winner}',
      'Vở kịch nơi sân đình đã hạ màn. Kết cục cuối cùng của làng ta: {winner}',
    ],
  },
  humorous: {
    GAME_START: [
      'Chào mừng đến với ngôi làng ít người nhưng nhiều drama. Giữ chặt lá bài kẻo lộ nét mặt nhé!',
      'Wifi mất kết nối, đường về nhà bị chặn, và ai đó ở đây chuẩn bị diễn sâu hết cỡ. Trò chơi bắt đầu!',
      'Hãy chuẩn bị tinh thần: tình bạn có thể rạn nứt nhẹ sau ván này, nhưng niềm vui thì chắc chắn còn nguyên!',
      'Mọi người đều trông rất vô tội... cho đến khi đồng hồ điểm nửa đêm. Bắt đầu thôi!',
    ],
    NIGHT_FALL: [
      'Đêm thứ {night} tới rồi. Tắt chế độ nói dối, nhắm mắt ngủ ngoan nào mọi người.',
      'Đêm thứ {night} đã điểm! Xin mời cả làng nhắm mắt, không được hé mí nhìn trộm đâu nhé.',
      'Giờ giới nghiêm đêm thứ {night} bắt đầu. Ai ngáy thì ngáy khẽ thôi kẻo lộ vị trí đấy!',
      'Đêm thứ {night} buông xuống. Tạm gác mọi ân oán ban ngày lại, mời cả nhà đi ngủ.',
    ],
    PLAYER_TURN: [
      'Mời {player} nhận máy làm việc mờ ám một cách thật tự nhiên.',
      'Đến lượt {player} rồi! Cầm máy nhẹ nhàng, bấm dứt khoát và đừng có cười tủm tỉm.',
      'Mời {player} mở mắt... Làm gì thì làm nhanh gọn lẹ kẻo hàng xóm nghi ngờ nhé.',
      'Sân khấu đêm nay dành cho {player}. Hoàn thành nhiệm vụ rồi trả máy thật bình tĩnh nào.',
    ],
    TURN_COMPLETE: [
      'Chốt đơn! Đừng cười tủm tỉm kẻo hàng xóm nghi ngờ nhé.',
      'Xong phim! Đặt máy xuống thật êm như chưa từng có cuộc chia ly.',
      'Tuyệt vời, giữ mặt lạnh như tiền rồi nhắm mắt ngủ tiếp thôi.',
      'Hoàn tất! Đừng thở phào mạnh quá, cả bàn nghe thấy hết bây giờ.',
    ],
    DAWN_PEACEFUL: [
      'Ngày {day} quá êm đềm, Sói đêm qua chắc đi ăn kiêng rồi.',
      'Bình minh ngày {day} đẹp như mơ! Đêm qua không ai bị loại, chắc phe ác ngủ quên hết cả.',
      'Ngày {day} điểm danh đủ mặt anh tài! Có vẻ đêm qua là một đêm hòa bình hiếm hoi.',
      'Chào ngày mới {day}! Không có án mạng nào xảy ra, mọi người cứ tiếp tục nghi ngờ nhau trong hòa bình nhé.',
    ],
    DAWN_SINGLE_DEATH: [
      'Tin buồn sáng ngày {day}: {dead} đã chính thức gia nhập hội khán giả.',
      'Sáng ngày {day} mở mắt ra đã thấy thiếu một chân trà đá... Chia buồn cùng {dead} nhé!',
      'Ngày {day} bắt đầu bằng một pha tiễn bạn lên đường: {dead} đã không qua khỏi đêm qua.',
      'Xin một phút mặc niệm sáng ngày {day} cho {dead}, người vừa nhận vé ngồi ngoài cổ vũ.',
    ],
    DAWN_MULTI_DEATH: [
      'Sáng ngày {day} quá căng thẳng! Các bạn vừa chia tay sớm: {dead}.',
      'Combo đêm qua hơi gắt cho ngày {day}! Hội khán giả vừa kết nạp thêm: {dead}.',
      'Ngày {day} thức dậy mà giật cả mình... Danh sách ngồi xem miễn phí gọi tên: {dead}.',
      'Đêm qua bận rộn quá mức cho phép! Sáng ngày {day} chúng ta tạm biệt: {dead}.',
    ],
    DISCUSSION_START: [
      'Ngày {day} mở mic! Bắt đầu màn đấu khẩu và chỉ tay năm ngón.',
      'Sân khấu hài kịch kết hợp trinh thám ngày {day} chính thức sáng đèn! Ai diễn tốt nhất hôm nay?',
      'Giờ giải trình ngày {day} bắt đầu. Ai im lặng là đáng nghi, mà ai nói nhiều quá cũng đáng nghi luôn!',
      'Họp chợ ngày {day} thôi bà con ơi! Kéo ghế lại gần và bắt đầu màn bóc phốt nào.',
    ],
    VOTING_START: [
      'Hết giờ cãi vã, tới lúc bấm nút chọn người lên thớt!',
      'Nói nhiều không bằng một lá phiếu chất lượng. Mời cả làng chọn gương mặt vàng hôm nay!',
      'Đã đến lúc thực hành tình đồng đội... bằng cách tiễn một người ra đảo!',
      'Hòm phiếu mở cửa! Hãy bỏ phiếu theo con tim, lý trí, hoặc đơn giản là theo số đông.',
    ],
    VOTE_TIE: [
      'Hai bên cân kèo quá! Mời bỏ phiếu lại cho rõ ràng.',
      'Hòa phiếu rồi! Có vẻ drama vẫn chưa đủ độ, mời mọi người chốt lại một lần nữa.',
      'Tỷ số đang cân bằng tuyệt đối. Mời các chiến thần phân tích bỏ phiếu lại nào!',
      'Bất phân thắng bại! Xin mời vòng tròn bỏ phiếu lại cho đỡ hồi hộp.',
    ],
    EXECUTION: [
      'Chúc mừng {player} đã nhận vé xem trận đấu từ hàng ghế VIP.',
      'Cả làng đồng lòng tiễn {player} ra đảo nghỉ mát sớm. Nhớ đừng nhắc bài cho người ở lại nhé!',
      'Bản án đã chốt: {player} chính thức chuyển sang chế độ khán giả im lặng.',
      'Tạm biệt {player}! Cảm ơn bạn đã đóng góp những phút giây đầy nghi ngờ cho tập thể.',
    ],
    NO_EXECUTION: [
      'Hòa bình lập lại tạm thời, không ai bị treo cổ hôm nay.',
      'Không chốt được kèo nào hôm nay! Mọi người về ngủ sớm giữ sức tối mai cãi tiếp.',
      'Chưa đủ bằng chứng kết tội ai, cả làng giải tán trong sự nghi ngờ nhẹ.',
      'Hôm nay không có ai lên thớt. Nhưng tối nay nhớ cảnh giác nhé, drama chưa dừng đâu!',
    ],
    PRINCE_IMMUNITY: [
      'Bất ngờ chưa? {player} là Hoàng tử! Mời cả làng đi ngủ ngay lập tức.',
      'Ú òa! {player} rút thẻ Hoàng tử miễn tử ra trước sự ngỡ ngàng của toàn thể hội đồng!',
      'Tưởng bị treo cổ ai ngờ {player} là Hoàng tử xịn! Thôi giải tán đi ngủ hết đi mọi người ơi.',
      'Pha lật kèo đi vào lòng đất cho phe đối lập: {player} là Hoàng tử! Án phạt hủy bỏ!',
    ],
    GAME_OVER: [
      'Hạ màn rồi bà con ơi! {winner}',
      'Trận đấu kết thúc, mọi mặt nạ đều rơi xuống hết rồi! Chiến thắng thuộc về: {winner}',
      'Cuối cùng cũng tìm ra chân ái của ván này! Xin chúc mừng: {winner}',
      'Xong phim! Giờ là lúc chỉ mặt đặt tên và cười hả hê: {winner}',
    ],
  },
  concise: {
    GAME_START: ['Ván đấu bắt đầu.', 'Trận đấu sẵn sàng. Bắt đầu màn đêm đầu tiên.'],
    NIGHT_FALL: ['Đêm {night}. Mọi người nhắm mắt.', 'Đêm thứ {night} bắt đầu. Tất cả nhắm mắt lại.'],
    PLAYER_TURN: ['Đến lượt {player}.', 'Mời {player} nhận máy.'],
    TURN_COMPLETE: ['Đã xong. Chuyển máy tiếp theo.', 'Hoàn tất lượt. Đưa máy cho người kế tiếp.'],
    DAWN_PEACEFUL: ['Ngày {day}: Không có ai chết đêm qua.', 'Bình minh ngày {day}: Đêm qua bình yên.'],
    DAWN_SINGLE_DEATH: ['Ngày {day}: {dead} đã chết.', 'Bình minh ngày {day}: {dead} đã bị loại đêm qua.'],
    DAWN_MULTI_DEATH: ['Ngày {day}: {dead} đã chết.', 'Bình minh ngày {day}: Đã mất {dead}.'],
    DISCUSSION_START: ['Thảo luận ngày {day} bắt đầu.', 'Bắt đầu phiên thảo luận ngày {day}.'],
    VOTING_START: ['Bắt đầu bỏ phiếu treo cổ.', 'Mời cả làng bỏ phiếu xét xử.'],
    VOTE_TIE: ['Hòa phiếu. Bỏ phiếu lại.', 'Số phiếu bằng nhau. Mời bỏ phiếu lại.'],
    EXECUTION: ['{player} bị treo cổ.', 'Kết quả: {player} bị loại.'],
    NO_EXECUTION: ['Không có ai bị treo cổ.', 'Hôm nay không ai bị loại.'],
    PRINCE_IMMUNITY: ['{player} là Hoàng tử nên miễn treo cổ. Chuyển sang đêm.'],
    GAME_OVER: ['Kết thúc trận: {winner}', 'Trận đấu kết thúc. Phe thắng: {winner}'],
  },
};

export function renderNarrationLine(
  style: NarrationStyle,
  key: NarrationEventKey,
  ctx: NarrationContext = {},
  seedOffset: number = 0,
): string {
  const pool = TEMPLATES[style][key];
  const effectiveIndex =
    Math.abs(seedOffset + (ctx.nightNumber ?? 0) * 3 + (ctx.dayNumber ?? 0) * 5) % pool.length;
  const raw = pool[effectiveIndex] ?? pool[0] ?? '';
  return raw
    .replaceAll('{night}', String(ctx.nightNumber ?? 1))
    .replaceAll('{day}', String(ctx.dayNumber ?? 1))
    .replaceAll('{player}', ctx.playerName ?? 'Người chơi')
    .replaceAll('{dead}', (ctx.deadNames ?? []).join(', '))
    .replaceAll('{winner}', ctx.winnerTitle ?? '');
}
