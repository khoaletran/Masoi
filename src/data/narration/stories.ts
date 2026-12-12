export interface StoryScenario {
  id: string;
  title: string;
  genreLabel: string;
  setting: string;
  openingNarration: string;
  nightHooks: string[];
  dawnPeacefulEpisodes: string[];
  dawnSingleDeathEpisodes: string[];
  dawnMultiDeathEpisodes: string[];
  endingTagline: string;
}

export const STORY_SCENARIOS: StoryScenario[] = [
  {
    id: 'mansion_snowstorm',
    title: 'Biệt Thự Sương Mù',
    genreLabel: 'Trinh thám cổ điển',
    setting: 'Căn biệt thự gỗ trên đỉnh đồi bị bão tuyết cắt đứt mọi liên lạc.',
    openingNarration:
      'Cây cầu gỗ dẫn lên biệt thự đã gãy sập sau cơn bão tuyết. Không còn đường lui, không còn tín hiệu cầu cứu... Giữa những vị khách lịch lãm đêm nay, có kẻ đang mang theo một bản án.',
    nightHooks: [
      'Gió tuyết đập mạnh vào khung cửa kính đại sảnh. Chiếc đồng hồ quả lắc vừa điểm canh ba, và ánh nến lại tắt lịm.',
      'Những dấu chân mờ trên hành lang tầng hai vẫn chưa kịp tan. Càng ít người ngồi lại bên bàn ăn, sự thật càng trở nên đáng sợ.',
      'Cơn bão ngoài kia chưa có dấu hiệu dừng lại. Đêm nay, bất kỳ tiếng gõ cửa nào cũng có thể là lời từ biệt.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, tiếng cào xé vang lên ngoài hành lang tầng dưới, nhưng mọi cánh cửa gỗ sồi đều được chốt chặt kịp thời. Bình minh ngày {day} ló rạng, toàn bộ vị khách vẫn có mặt đầy đủ bên bàn ăn sáng.',
      'Bóng đen lướt qua đại sảnh lúc nửa đêm đã buộc phải rút lui khi ánh đèn bất ngờ bật sáng. Sáng ngày {day}, tuyết ngoài hiên vẫn trắng xóa và không có ai thiệt mạng.',
      'Một âm mưu đột nhập lúc canh ba đã bị chặn đứng ngay trước ngưỡng cửa. Ngày {day} bắt đầu trong sự nhẹ nhõm hiếm hoi, dù ánh mắt nghi kỵ vẫn chưa hề dứt.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, kẻ thủ ác đã phá khóa đột nhập vào hành lang phía Tây giữa cơn bão tuyết. Nghe thấy tiếng động lạ, {dead} lao ra chắn cửa để đánh động cho mọi người và đã anh dũng hi sinh trước bình minh ngày {day}.',
      'Khi đồng hồ quả lắc điểm ba giờ sáng, một bóng đen bất ngờ tấn công từ phía cầu thang gỗ. {dead} kịp thời bước ra cản đường để giữ an toàn cho những người khác, nhưng đã không thể qua khỏi đêm nay.',
      'Ánh sáng ngày {day} rọi xuống chiếc ghế trống bên bàn ăn. Đêm qua, {dead} phát hiện kẻ gian rình rập ngoài phòng khách, quyết định ở lại ngăn chặn và đã ngã xuống trong thầm lặng.',
      'Trên thềm hành lang ngày {day} chỉ còn lại ngọn đèn dầu vỡ và vài vết tuyết tan. Đêm qua, {dead} đã một mình đối mặt với mối nguy trong bóng tối để bảo vệ cả biệt thự.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua là một đêm kinh hoàng khi bóng tối tràn vào biệt thự từ cả hai đầu hành lang. Dù đã cố gắng chống trả và bảo vệ mọi người, {dead} đều đã hi sinh trước khi bình minh ngày {day} kịp lên.',
      'Bão tuyết ngày {day} mang theo tang thương nặng nề. Đêm qua, khi kẻ săn mồi đồng loạt ra tay, {dead} đã không thể trở lại bên bàn ăn sáng.',
      'Tiếng đổ vỡ giữa đêm khuya khiến cả biệt thự bàng hoàng. Sáng ngày {day}, chúng ta mất đi {dead} sau một cuộc đối đầu khốc liệt trong bóng tối.',
    ],
    endingTagline: 'Cơn bão tuyết tan dần, để lại toàn bộ bí mật của căn biệt thự cổ.',
  },
  {
    id: 'orient_express_fog',
    title: 'Chuyến Tàu Đêm Mắc Kẹt',
    genreLabel: 'Án mạng phòng kín',
    setting: 'Đoàn tàu tốc hành dừng khẩn cấp giữa hẻm núi phủ sương mù.',
    openingNarration:
      'Đoàn tàu tốc hành bất ngờ phanh gấp giữa hẻm núi mù sương, đường ray phía trước đã bị sạt lở. Trong toa hạng nhất khóa kín từ bên trong, một trò chơi sinh tử vừa âm thầm khởi động.',
    nightHooks: [
      'Tiếng còi tàu tắt lịm giữa thung lũng tĩnh mịch. Hành lang toa xe hẹp đến mức không ai có thể đi qua mà không để lại tiếng bước chân.',
      'Ánh đèn dầu trong toa ăn chập chờn theo từng cơn gió lùa. Mỗi tấm vé tàu đêm nay đều đi kèm một lời nói dối.',
      'Đồng hồ bỏ túi của trưởng tàu đã dừng lại ở nửa đêm. Kẻ thủ ác vẫn đang ngồi đâu đó ngay trong khoang hành khách này.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, có tiếng lách cách thử khóa tại các buồng ngủ toa hạng nhất, nhưng chốt an toàn vẫn đứng vững. Bình minh ngày {day}, toàn bộ hành khách đều bước ra toa ăn bình an.',
      'Ánh đèn pin của nhân viên gác tàu bất ngờ quét dọc hành lang lúc nửa đêm đã khiến kẻ rình rập phải lùi bước. Sáng ngày {day}, chuyến tàu vẫn giữ nguyên quân số.',
      'Một cuộc đột kích âm thầm giữa các toa xe đã bất thành trước bình minh ngày {day}. Tuy nhiên, bầu không khí trong khoang kín ngày càng ngột ngạt.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, một kẻ bí ẩn đã cạy cửa nối giữa hai toa tàu để lẻn vào khoang ngủ. {dead} nghe tiếng động liền bước ra hành lang ngăn chặn cho cả toa và đã hi sinh trước sáng ngày {day}.',
      'Khi đoàn tàu chìm vào bóng tối lúc canh ba, nguy hiểm bất ngờ ập đến từ cuối toa xe. {dead} đã đứng ra chắn lối, giúp mọi người kịp khóa chặt cửa buồng, nhưng bản thân không qua khỏi.',
      'Sáng ngày {day}, buồng ngủ của {dead} mở toang trong làn sương lạnh. Đêm qua, hành khách này đã phát hiện kẻ đột nhập và đánh đổi mạng sống để bảo vệ sự an toàn cho cả khoang.',
      'Chiếc đồng hồ bỏ túi rơi bên hành lang toa xe sáng ngày {day} là dấu vết duy nhất còn lại. Đêm qua {dead} đã ra tay cản bước hung thủ và vĩnh viễn nằm lại trên chuyến tàu.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, kẻ thủ ác đã ra tay liên tiếp dọc theo hành lang hẹp của toa hạng nhất. Sáng ngày {day}, đoàn tàu bàng hoàng khi mất đi {dead}.',
      'Tiếng kính vỡ giữa hẻm núi đêm qua báo hiệu một thảm kịch không thể cứu vãn. Trước bình minh ngày {day}, {dead} đều đã ngã xuống khi cố bảo vệ khoang tàu.',
      'Sương mù ngày {day} tràn vào toa xe lạnh ngắt. Đêm qua, cuộc phục kích trong phòng kín đã cướp đi sinh mạng của {dead}.',
    ],
    endingTagline: 'Đoàn tàu cuối cùng cũng chuyển bánh, mang theo sự thật ra khỏi màn sương.',
  },
  {
    id: 'river_village_curse',
    title: 'Lời Nguyền Xóm Bến Sông',
    genreLabel: 'Linh dị dân gian',
    setting: 'Ngôi làng cổ bên bến đò vắng vào đêm rằm không trăng.',
    openingNarration:
      'Trống đình đổ ba hồi giữa đêm không trăng, con đò ngang duy nhất nơi bến sông đã đứt dây trôi mất. Giữa lũy tre xanh yên ả thường ngày, có kẻ mang lốt người vừa bước qua cổng làng.',
    nightHooks: [
      'Sương trắng bốc lên từ mặt sông lạnh buốt, phủ kín từng mái ngói rêu phong. Tiếng chó tru đầu ngõ báo hiệu màn đêm chưa chịu buông tha.',
      'Ngọn đèn dầu nơi sân đình chỉ còn le lói. Sau những cánh cửa gỗ cài then, ai nấy đều nín thở nghe tiếng bước chân ngoài hiên.',
      'Gió bấc thổi rạp hàng cau trước ngõ. Đêm nay dài hơn mọi đêm... và lòng tin giữa hàng xóm láng giềng đang rạn nứt từng giờ.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, bóng sói lảng vảng quanh lũy tre đầu xóm nhưng thấy tiếng mõ tuần vang lên liền rút lui vào màn sương. Gà gáy sáng ngày {day}, bà con cả làng vẫn bình an vô sự.',
      'Dù gió bấc thổi tắt ngọn đèn nơi bến đò lúc canh ba, mọi cánh cổng nhà dân vẫn đóng kín an toàn. Sáng ngày {day}, khói bếp lại bay lên yên bình.',
      'Kẻ gian đã rình rập ngoài sân đình suốt đêm qua nhưng không tìm được sơ hở nào. Ngày {day} mở ra trong niềm vui khi không ai bị hại.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, làng ta bị sói đột nhập vào tấn công giữa lúc sương mù dày đặc. Nghe tiếng động ngoài ngõ, {dead} vội chạy ra bảo vệ mọi người nên đã anh dũng hi sinh trước sáng ngày {day}.',
      'Lúc canh ba đêm qua, bóng dữ bất ngờ phá rào tre xông vào xóm. {dead} đã cầm đèn dầu chạy ra cản đường để hàng xóm kịp đóng cửa cố thủ, rồi vĩnh viễn không trở về.',
      'Sáng ngày {day}, cả xóm bàng hoàng trước cổng đình. Đêm qua, {dead} phát hiện kẻ săn mồi lẻn vào làng, đã quyết định ở lại đánh lạc hướng để cứu mọi người và ngã xuống.',
      'Tiếng trống báo tang vang lên đầu ngày {day}. Đêm qua, {dead} đã một mình đứng mũi chịu sào ngoài bến sông để giữ bình yên cho cả làng.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, bầy sói hung hãn đã tràn qua lũy tre tấn công nhiều nhà cùng lúc. Dù {dead} đã liều mình ra sức bảo vệ bà con, tất cả đều đã hi sinh trước bình minh ngày {day}.',
      'Tang thương bao trùm xóm bến sông sáng ngày {day}. Trong cuộc đột kích đêm qua, làng ta cùng lúc mất đi những người con quả cảm: {dead}.',
      'Sương tan đầu ngày {day} để lại nỗi đau khôn xiết nơi đầu ngõ. Đêm qua, {dead} đều đã ngã xuống khi cố gắng giữ vững cổng làng.',
    ],
    endingTagline: 'Tiếng gà gáy sáng vang khắp bến sông, khép lại đêm dài đầy ám ảnh.',
  },
  {
    id: 'red_night_dossier',
    title: 'Hồ Sơ Vụ Án Đêm Đỏ',
    genreLabel: 'Trinh thám tâm lý',
    setting: 'Phòng lưu trữ hồ sơ mật trong một đêm mưa không ngớt.',
    openingNarration:
      'Tập hồ sơ vụ án vừa được đặt lên bàn dưới ánh đèn vàng vọt. Mọi người ở đây đều có lý do để im lặng, và vài người trong số đó có động cơ để ra tay.',
    nightHooks: [
      'Tiếng mưa gõ đều trên mái tôn như nhịp đếm ngược của thời gian. Những lời khai tưởng chừng hoàn hảo đang bắt đầu lộ ra vết nứt.',
      'Một trang ghi chú bị xé dở vẫn nằm lặng lẽ trên mặt bàn. Trong cuộc đấu trí này, kẻ thắng là kẻ giữ được cái đầu lạnh nhất.',
      'Ánh đèn bàn hắt bóng dài lên bức tường ẩm ướt. Đừng tin vào vẻ mặt bình thản... hãy nhìn vào những chi tiết bị bỏ qua.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, hệ thống khóa phòng lưu trữ có dấu hiệu bị can thiệp lúc nửa đêm nhưng kế hoạch ám sát đã thất bại. Sáng ngày {day}, toàn bộ thành viên vẫn có mặt đầy đủ.',
      'Cơn mưa rào làm át đi mọi tiếng động, nhưng sự cảnh giác cao độ đã giúp mọi người thoát nạn. Bình minh ngày {day} bắt đầu mà không có thêm nạn nhân nào.',
      'Hung thủ đã tiếp cận khu vực hành lang trong đêm, song buộc phải rút lui tay trắng. Hồ sơ ngày {day} ghi nhận một đêm bình yên hiếm hoi.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, hung thủ đã cắt nguồn điện để đột nhập vào phòng hồ sơ. Khi phát hiện kẻ lạ mặt, {dead} lao ra che chắn cho đồng đội và đã hi sinh trước rạng sáng ngày {day}.',
      'Bản báo cáo sáng ngày {day} ghi lại một cuộc phục kích chớp nhoáng trong bóng tối. {dead} đã kịp thời bấm chuông cảnh báo cho cả nhóm trước khi ngã xuống.',
      'Ánh đèn bàn ngày {day} soi rõ tập tài liệu xáo trộn. Đêm qua, {dead} đã đối mặt trực diện với kẻ thủ ác để bảo vệ bằng chứng quan trọng và không qua khỏi.',
      'Trong màn mưa lạnh buốt đêm qua, {dead} phát hiện bẫy phục kích đặt gần cửa chính. Vì muốn cứu những người bên trong, người này đã bước ra trước và ra đi mãi mãi.',
    ],
    dawnMultiDeathEpisodes: [
      'Hồ sơ ngày {day} nhuốm màu tang tóc khi kế hoạch tấn công kép được kích hoạt trong đêm. Dù đã cố gắng bảo vệ lẫn nhau, {dead} đều đã hi sinh.',
      'Đêm mưa vừa qua trở thành bi kịch lớn nhất của vụ án. Sáng ngày {day}, căn phòng lặng đi khi mất cùng lúc {dead}.',
      'Kẻ thủ ác đã ra tay không khoan nhượng trước rạng sáng ngày {day}. Những cái tên vĩnh viễn khép lại hồ sơ đêm qua: {dead}.',
    ],
    endingTagline: 'Tập hồ sơ Đêm Đỏ chính thức đóng dấu kết thúc điều tra.',
  },
  {
    id: 'clocktower_island',
    title: 'Hòn Đảo Tháp Đồng Hồ',
    genreLabel: 'Bí ẩn biệt lập',
    setting: 'Hòn đảo đá cô lập nơi thủy triều dâng cao che lấp lối về.',
    openingNarration:
      'Thủy triều dâng cao đã nuốt chửng con đường đá duy nhất nối hòn đảo với đất liền. Khi tiếng chuông từ tháp đồng hồ cũ vang lên, mọi vị khách đều hiểu rằng không ai có thể rời đi trước bình minh.',
    nightHooks: [
      'Sóng biển vỗ ầm ầm vào vách đá dưới chân tháp. Kim đồng hồ nhích từng nấc nặng nề trong bóng tối.',
      'Ánh trăng lờ mờ phản chiếu trên mặt nước đen thẫm. Trên hòn đảo nhỏ bé này, không có chỗ nào để trốn chạy mãi mãi.',
      'Tiếng bánh răng cũ kỹ trên đỉnh tháp lại rít lên giữa canh khuya. Mỗi vòng quay đều kéo theo một bí mật sắp bị phơi bày.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, tiếng bánh răng tháp đồng hồ gõ vang giữa cơn gió biển, nhưng mọi căn phòng trên đảo đều giữ được an toàn. Sáng ngày {day}, thủy triều vẫn cao và chưa ai gặp nạn.',
      'Có bóng người lướt qua cầu thang đá lúc nửa đêm, song đã nhanh chóng biến mất khi nghe tiếng bước chân tuần tra. Bình minh ngày {day} trôi qua bình yên.',
      'Kẻ ẩn mặt trên đảo đã tìm cách tiếp cận khu nhà chính nhưng bất thành. Ngày {day} bắt đầu với đầy đủ gương mặt bên tháp đá.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, giữa tiếng sóng gầm ngoài vách đá, kẻ săn mồi đã lẻn vào khu nhà chính. {dead} nghe tiếng cửa mở liền chạy ra chắn lối bảo vệ mọi người và đã hi sinh trước bình minh ngày {day}.',
      'Khi chuông tháp điểm hai giờ sáng, một cuộc tấn công bất ngờ nổ ra dưới chân cầu thang đá. {dead} đã dũng cảm giữ chân kẻ địch để cả nhóm rút về phòng an toàn, rồi ngã xuống.',
      'Sáng ngày {day}, ngọn gió biển thổi qua tháp đồng hồ lạnh lẽo. Đêm qua, {dead} phát hiện kẻ gian đang phá hỏng lối thoát duy nhất nên đã ra ngăn cản và không qua khỏi.',
      'Bên bậc thềm đá ngày {day} chỉ còn lại chiếc đèn bão tắt ngấm. Đêm qua, {dead} đã đánh đổi mạng sống của mình để cảnh báo nguy hiểm cho cả hòn đảo.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, sóng lớn và bóng tối đã che chở cho một cuộc tấn công tàn khốc trên đảo. Sáng ngày {day}, mọi người bàng hoàng khi mất đi {dead}.',
      'Tiếng chuông tháp đồng hồ ngày {day} ngân lên đầy tang tóc. Đêm qua, {dead} đã không thể vượt qua khi cố bảo vệ khu nhà chính.',
      'Trước khi thủy triều kịp rút vào sáng ngày {day}, bi kịch đã ập xuống hòn đảo. Những người vĩnh viễn ở lại sau đêm qua: {dead}.',
    ],
    endingTagline: 'Thủy triều rút xuống khi bình minh lên, trả lại sự yên bình cho tháp đồng hồ.',
  },
  {
    id: 'lighthouse_eclipse',
    title: 'Ngọn Hải Đăng Đêm Nhật Thực',
    genreLabel: 'Kinh dị Gothic',
    setting: 'Ngọn hải đăng cổ nơi ngọn đèn xoay bỗng tắt lịm giữa biển đêm.',
    openingNarration:
      'Bầu trời chuyển màu tím thẫm rồi tối sầm lại ngay khi ngọn đèn hải đăng bất ngờ vụt tắt. Bị cô lập giữa biển khơi cuộn sóng, nhóm người trú ẩn buộc phải đối mặt với kẻ ẩn mình trong bóng tối.',
    nightHooks: [
      'Cầu thang xoắn ốc bằng sắt lạnh ngắt vang lên tiếng vọng mơ hồ. Bóng tối dưới tầng hầm như đang nuốt dần từng tia sáng cuối cùng.',
      'Gió biển rít qua khe cửa hẹp mang theo vị mặn chát và hơi lạnh. Trên ngọn tháp cao này, bất kỳ ai đứng sau lưng bạn đều có thể là mối nguy.',
      'Ánh chớp lóe lên ngoài khơi chỉ đủ soi rõ những gương mặt căng thẳng trong khoảnh khắc. Đêm nay, ngọn hải đăng chỉ dẫn đường cho sự thật.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, tiếng bước chân vang lên trên cầu thang xoắn ốc bằng sắt, nhưng cánh cửa buồng đèn vẫn khóa chặt. Ánh sáng ngày {day} ló rạng, không ai bị thương sau màn đêm.',
      'Dù gió bão gào thét quanh chân tháp, mọi người trú ẩn đều bình an qua đêm. Sáng ngày {day}, ngọn hải đăng giữ nguyên toàn bộ số người sống sót.',
      'Kẻ rình rập dưới tầng hầm đã không thể vượt qua bậc cửa sắt đêm qua. Bình minh ngày {day} đến trong sự cảnh giác cao độ.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, bóng tối từ tầng hầm tràn lên tấn công khu vực buồng trực. {dead} đã bước ra giữ chặt cánh cửa sắt để bảo vệ mọi người phía sau và anh dũng hi sinh trước ngày {day}.',
      'Khi tia chớp lóe sáng giữa đêm khuya, kẻ thủ ác bất ngờ lao ra từ góc khuất cầu thang. {dead} kịp thời đẩy đồng đội ra khỏi vùng nguy hiểm và đã không qua khỏi.',
      'Sáng ngày {day}, gió biển vẫn rít qua khung cửa ngọn hải đăng. Đêm qua, {dead} phát hiện có kẻ tìm cách phá hủy hệ thống đèn báo, liền ra ngăn chặn và vĩnh viễn nằm lại.',
      'Bậc thang sắt ngày {day} lạnh lẽo hơn bao giờ hết. Đêm qua, {dead} đã một mình đối mặt với mối đe dọa trong bóng tối để giữ an toàn cho cả tháp.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, giữa cơn bão biển gào thét, một cuộc tấn công dữ dội đã quét qua ngọn hải đăng. Sáng ngày {day}, cả nhóm đau đớn nhận ra đã mất {dead}.',
      'Bóng tối Gothic đêm qua để lại vết thương quá lớn cho ngày {day}. Dù đã dốc sức bảo vệ lẫn nhau, {dead} đều đã hi sinh.',
      'Ngọn hải đăng sáng ngày {day} chìm trong tang tóc. Đêm qua, bi kịch liên tiếp đã cướp đi {dead}.',
    ],
    endingTagline: 'Ánh đèn hải đăng bừng sáng trở lại, xua tan bóng tối phủ kín mặt biển.',
  },
  {
    id: 'monastery_bell',
    title: 'Tu Viện Chuông Đổ',
    genreLabel: 'Trinh thám cổ điển',
    setting: 'Tu viện đá trên núi cao bị sương mù bao phủ suốt nhiều ngày.',
    openingNarration:
      'Tiếng chuông đồng lớn trên gác mái tu viện bỗng ngân lên dù không có ai kéo dây. Giữa những hành lang đá lạnh lẽo và thư viện cổ đầy bụi, một bí mật bị chôn vùi nhiều năm đang thức dậy.',
    nightHooks: [
      'Ánh nến sáp chảy dài trên chân đèn đồng cũ kỹ. Sự tĩnh mịch của tu viện khiến từng tiếng thì thầm đều trở nên rõ mồn một.',
      'Những bức tranh tường cổ như đang dõi theo từng bước chân trong đêm. Kẻ phạm tội luôn quay lại nơi chúng giấu đi dấu vết đầu tiên.',
      'Sương núi tràn qua khung cửa vòm, mang theo cái lạnh thấm vào tận xương. Bình minh sắp tới, nhưng đêm nay vẫn chưa chịu kết thúc.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, sương núi tràn qua hành lang đá và có kẻ đã rình rập trước cửa thư viện, nhưng không ai bị hại. Sáng ngày {day}, toàn bộ tu viện vẫn bình an.',
      'Ngọn nến nơi chính điện cháy suốt đêm mà không tắt, như một điềm lành giữa sương mù. Bình minh ngày {day} bắt đầu trong yên bình.',
      'Âm mưu lén lút trong đêm đã bị đẩy lùi trước khi chuông sáng ngân vang. Ngày {day} giữ trọn vẹn số người có mặt.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, kẻ gian đã men theo hành lang đá cổ đột nhập vào khu phòng ngủ. Nghe tiếng bước chân, {dead} bước ra chất vấn và chặn đường để bảo vệ mọi người, rồi hi sinh trước sáng ngày {day}.',
      'Khi tiếng chuông gác mái bất ngờ rung khẽ lúc canh ba, nguy hiểm ập tới ngay cửa thư viện. {dead} đã kịp thời báo động cho cả tu viện trước khi ngã xuống.',
      'Sáng ngày {day}, chân đèn đồng trước cửa phòng của {dead} đổ nghiêng trên nền đá lạnh. Đêm qua, người này đã ở lại cản bước kẻ thủ ác và không thể tỉnh dậy.',
      'Sương núi ngày {day} phủ trắng sân tu viện. Đêm qua, {dead} đã dũng cảm đối đầu với bóng tối nơi hành lang vòm để giữ bình yên cho những người còn lại.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, sự tĩnh mịch của tu viện bị xé tan bởi một cuộc tấn công tàn nhẫn. Sáng ngày {day}, cả khu nhà đá bàng hoàng khi mất đi {dead}.',
      'Tiếng chuông báo tử ngân dài trong sương núi ngày {day}. Đêm qua, {dead} đều đã hi sinh khi cố gắng bảo vệ hành lang tu viện.',
      'Nền đá lạnh lẽo sáng ngày {day} ghi dấu một đêm đầy mất mát. Những cái tên không còn trở lại bên chính điện: {dead}.',
    ],
    endingTagline: 'Hồi chuông sáng vang lên thanh thản, khép lại vụ án trong tu viện cổ.',
  },
  {
    id: 'hilltop_sanatorium',
    title: 'Khu Điều Dưỡng Cuối Đồi',
    genreLabel: 'Kinh dị tâm lý',
    setting: 'Khu nhà cũ cuối đồi với những dãy hành lang dài và ánh đèn huỳnh quang chập chờn.',
    openingNarration:
      'Cánh cổng sắt nặng nề khép lại phía sau, khóa chặt mọi lối ra vào khu nhà cuối đồi. Khi ánh đèn hành lang bắt đầu nhấp nháy liên hồi, ranh giới giữa thực tại và nghi kỵ bỗng trở nên mong manh.',
    nightHooks: [
      'Tiếng bước chân đều đặn vang lên ngoài hành lang rồi dừng hẳn trước cửa phòng. Ai đó vẫn đang thức trong khi tất cả buộc phải nhắm mắt.',
      'Ánh đèn huỳnh quang chập chờn tạo nên những khoảng tối khó lường. Trong căn phòng kín này, trí nhớ của mỗi người đều có thể là một cái bẫy.',
      'Chiếc đồng hồ treo tường tích tắc chậm rãi giữa sự im lặng ngột ngạt. Chỉ còn vài giờ nữa trước khi toàn bộ sự thật bị lật mở.',
    ],
    dawnPeacefulEpisodes: [
      'Đêm qua, ánh đèn huỳnh quang nhấp nháy suốt hành lang dài nhưng không cánh cửa phòng nào bị phá vỡ. Sáng ngày {day}, tất cả mọi người đều an toàn.',
      'Tiếng bước chân ngoài hành lang bất ngờ dừng lại rồi rút đi lúc gần sáng. Bình minh ngày {day} trôi qua mà không có thương vong nào.',
      'Kế hoạch tập kích trong bóng tối đêm qua đã thất bại hoàn toàn. Ngày {day} bắt đầu với đầy đủ mọi người có mặt tại sảnh chính.',
    ],
    dawnSingleDeathEpisodes: [
      'Đêm qua, khi đèn hành lang vụt tắt, kẻ săn mồi đã đột nhập vào khu phòng nghỉ. {dead} nghe tiếng động liền lao ra chốt cửa giữ an toàn cho mọi người và đã hi sinh trước sáng ngày {day}.',
      'Lúc nửa đêm, một bóng đen bất ngờ lao tới từ cuối dãy hành lang tối. {dead} đã đứng ra chặn đường để những người khác kịp lùi vào trong, nhưng bản thân không qua khỏi.',
      'Sáng ngày {day}, cánh cửa phòng của {dead} hé mở dưới ánh đèn lạnh lẽo. Đêm qua, người này đã phát hiện kẻ đột nhập và đánh đổi mạng sống để bảo vệ cả nhóm.',
      'Tiếng đồng hồ treo tường tích tắc giữa sự im lặng rợn người đầu ngày {day}. Đêm qua, {dead} đã ra đi mãi mãi sau khi cố gắng ngăn chặn mối nguy từ bóng tối.',
    ],
    dawnMultiDeathEpisodes: [
      'Đêm qua, ánh đèn hành lang tắt lịm mở đầu cho một cuộc tấn công kinh hoàng. Sáng ngày {day}, khu nhà cuối đồi lặng đi khi mất cùng lúc {dead}.',
      'Sự im lặng ngột ngạt ngày {day} phủ lên toàn bộ dãy phòng. Đêm qua, {dead} đã không thể trở lại sau cuộc đối đầu trong bóng tối.',
      'Trước bình minh ngày {day}, bi kịch liên hoàn đã ập xuống khu điều dưỡng. Những người vĩnh viễn nằm lại sau đêm qua: {dead}.',
    ],
    endingTagline: 'Cánh cổng sắt mở ra dưới nắng sớm, khép lại chuỗi đêm dài nghẹt thở.',
  },
];

export function getStoryScenarioById(id?: string | null): StoryScenario | null {
  if (!id) return null;
  return STORY_SCENARIOS.find((story) => story.id === id) ?? null;
}

export function pickRandomStoryScenario(
  lastStoryId?: string | null,
  rng: () => number = Math.random,
): StoryScenario {
  const candidates =
    STORY_SCENARIOS.length > 1 && lastStoryId
      ? STORY_SCENARIOS.filter((story) => story.id !== lastStoryId)
      : STORY_SCENARIOS;
  const pool = candidates.length > 0 ? candidates : STORY_SCENARIOS;
  const rawIndex = Math.floor(Math.max(0, Math.min(0.999999999, rng())) * pool.length);
  return pool[rawIndex] ?? pool[0]!;
}

export function renderStoryDawnEpisode(
  story: StoryScenario,
  deadNames: string[],
  dayNumber: number,
  seedOffset: number = 0,
): string {
  const pool =
    deadNames.length === 0
      ? story.dawnPeacefulEpisodes
      : deadNames.length === 1
        ? story.dawnSingleDeathEpisodes
        : story.dawnMultiDeathEpisodes;
  const index = Math.abs(dayNumber + seedOffset) % pool.length;
  const template = pool[index] ?? pool[0] ?? '';
  return template
    .replaceAll('{day}', String(dayNumber))
    .replaceAll('{dead}', deadNames.join(', '));
}
