# WolfHost – Đặc tả Luật Chơi & Cơ Sở Dữ Liệu 64 Nhân Vật

Tài liệu đặc tả Phase 0 cho hệ thống quản trò tự động **WolfHost** (dành cho bộ bài vật lý **Ultimate Werewolf Deluxe Edition – 92 lá**).

## 1. Nguồn Tham Chiếu & Nguyên Tắc Trung Thực Dữ Liệu

1. **Nguồn danh mục & chức năng tiếng Việt (64 loại nhân vật, 9 nhóm)**:
   - `thuthuatchoi.com`: *Danh sách các nhân vật trong Ma Sói Ultimate (Ultimate Werewolf Deluxe Edition)*.
2. **Nguồn điểm cân bằng gốc (Village Impact / Balance Score) & thứ tự gọi đêm**:
   - Sách luật chính thức *Ultimate Werewolf: Ultimate Edition / Deluxe Edition* của Bézier Games (Ted Alspach).
3. **Nguyên tắc kiểm chứng**:
   - Không tự bịa điểm cân bằng chính thức cho các lá chưa xác minh được trong tài liệu gốc: **34 vai trò cơ bản + 5 vai trò mở rộng đã đối chiếu** (`big_bad_wolf: -9`, `dire_wolf: -4`, `huntress: +3`, `mad_bomber: -2`, `mentalist: +6`) dùng điểm số chính thức; **25 vai trò mở rộng còn lại** đặt `balanceScore: null`.
   - Số lượng bản sao mặc định cho bộ bài vật lý 92 lá được cung cấp như cấu hình khởi tạo và **cho phép người chơi chỉnh sửa trực tiếp trong Cài đặt** ("Cần đối chiếu bộ bài vật lý thực tế của bạn").

---

## 2. Danh Mục Đầy Đủ 64 Loại Nhân Vật (9 Nhóm)

### 2.1. Phe Dân Làng (`villager` — 22 vai)

| ID | Tên tiếng Việt | Tên tiếng Anh | Điểm gốc | Hỗ trợ logic (MVP) | Ghi chú triển khai |
|---|---|---|---:|:---:|---|
| `apprentice_seer` | Tiên tri tập sự | Apprentice Seer | +4 | Có | Kế thừa khi Tiên tri chết |
| `aura_seer` | Tiên tri hào quang | Aura Seer | +3 | Có | Soi người có chức năng đặc biệt (không phải Dân thường / Ma sói) |
| `bodyguard` | Bảo vệ | Bodyguard | +3 | Có | Không tự bảo vệ, không bảo vệ cùng người 2 đêm liên tiếp |
| `cupid` | Thần tình yêu | Cupid | -3 | Có | Đêm 1 ghép đôi 2 người (có thể chọn bản thân) |
| `diseased` | Người bệnh | Diseased | +3 | Có | Sói cắn trúng bị bệnh, không giết được đêm kế tiếp |
| `ghost` | Con ma | Ghost | +2 | Không (Phase 7) | Chết đêm đầu, viết gợi ý 1 chữ cái mỗi đêm |
| `hunter` | Thợ săn | Hunter | +3 | Có | Khi chết bắn lập tức 1 người hoặc bắn lên trời |
| `idiot` | Thằng ngốc | Idiot | +2 | Có | Luôn bỏ phiếu tán thành treo cổ trong biểu quyết |
| `lycan` | Người hóa sói | Lycan | -1 | Có | Phe Dân nhưng Tiên tri soi ra Ma sói |
| `mason` | Sinh đôi | Mason | +2 | Có | Đêm 1 nhận diện đồng đội Sinh đôi (tối thiểu 2 lá) |
| `mayor` | Thị trưởng | Mayor | +2 | Có | Phiếu biểu quyết ban ngày tính ×2 trọng số |
| `old_hag` | Phù thủy già | Old Hag | +1 | Có | Đuổi 1 người khỏi làng ngày hôm sau (cấm thảo luận & bỏ phiếu, không tự chọn) |
| `pacifist` | Người yêu hòa bình | Pacifist | -2 | Có | Luôn bỏ phiếu tha sống trong biểu quyết |
| `pi` | Thám tử | P.I. | +3 | Có | 1 lần/trận kiểm tra 1 người và 2 người ngồi kề còn sống có Sói không |
| `priest` | Thầy tu | Priest | +3 | Có | 1 lần/trận ban khiên thánh bất tử ban đêm tới lần bị tấn công tiếp theo |
| `prince` | Hoàng tử | Prince | +3 | Có | Lần đầu bị treo cổ sẽ lật bài miễn chết và chuyển sang đêm |
| `seer` | Tiên tri | Seer | +7 | Có | Mỗi đêm soi 1 người xem thuộc nhóm Ma sói hay không |
| `spellcaster` | Người phù phép | Spellcaster | +1 | Có | Mỗi đêm làm câm 1 người ngày hôm sau (không lặp lại cùng người) |
| `tough_guy` | Người cứng cỏi | Tough Guy | +3 | Có | Bị Sói cắn sống thêm 1 ngày, chết vào đêm kế tiếp |
| `troublemaker` | Kẻ phá rối | Troublemaker | +2 | Có | 1 lần/trận kích hoạt 2 lượt treo cổ cho ngày hôm sau |
| `villager` | Dân làng | Villager | +1 | Có | Không có kỹ năng đêm, thực hiện thao tác giả (Blind Turn) |
| `witch` | Phù thủy | Witch | +4 | Có | 1 bình cứu nạn nhân Sói + 1 bình độc giết 1 người; có thể dùng cùng đêm |

### 2.2. Phe Ma Sói (`werewolf` — 5 vai)

| ID | Tên tiếng Việt | Tên tiếng Anh | Điểm gốc | Hỗ trợ logic (MVP) | Ghi chú triển khai |
|---|---|---|---:|:---:|---|
| `minion` | Kẻ phản bội | Minion | -6 | Có | Biết Sói, thắng cùng Sói, không bỏ phiếu cắn đêm, Tiên tri soi ra Dân |
| `sorceress` | Pháp sư sói | Sorceress | -3 | Có | Soi tìm Tiên tri mỗi đêm; không biết Sói, Tiên tri soi ra Dân |
| `werewolf` | Ma sói | Werewolf | -6 | Có | Nhận diện đồng đội đêm 1, bỏ phiếu cắn nạn nhân mỗi đêm |
| `lone_wolf` | Sói cô đơn | Lone Wolf | -5 | Có | Thức dậy cùng Sói nhưng chỉ thắng nếu là Sói duy nhất sống sót khi phe Sói thắng / sống cuối cùng |
| `wolf_cub` | Sói con | Wolf Cub | -8 | Có | Cắn cùng Sói; nếu chết (ngày hoặc đêm), đêm sau Sói được chọn tối đa 2 mục tiêu |

### 2.3. Nhân Vật Đổi Phe (`switching` — 3 vai)

| ID | Tên tiếng Việt | Tên tiếng Anh | Điểm gốc | Hỗ trợ logic (MVP) | Ghi chú triển khai |
|---|---|---|---:|:---:|---|
| `cursed` | Kẻ bị nguyền rủa | Cursed | -3 | Có | Ban đầu là Dân; bị Sói cắn không chết mà hóa Sói vào đêm kế tiếp |
| `doppelganger` | Nhân bản | Doppelgänger | -2 | Có | Đêm 1 chọn mục tiêu; khi mục tiêu chết, bí mật thừa kế vai trò & phe của mục tiêu |
| `drunk` | Say rượu | Drunk | -3 | Có | 2 đêm đầu là Dân; đêm 3 nhận vai trò thật bí mật từ lá bài dự bị |

### 2.4. Phe Thứ Ba (`third_party` — 4 vai)

| ID | Tên tiếng Việt | Tên tiếng Anh | Điểm gốc | Hỗ trợ logic (MVP) | Ghi chú triển khai |
|---|---|---|---:|:---:|---|
| `cult_leader` | Trưởng giáo phái | Cult Leader | +1 | Có | Mỗi đêm kết nạp 1 người; thắng nếu mọi người còn sống thuộc giáo phái |
| `hoodlum` | Du côn | Hoodlum | 0 | Có | Đêm 1 chọn 2 mục tiêu; thắng kèm khi game kết thúc nếu cả 2 chết và Du côn còn sống |
| `tanner` | Chán đời | Tanner | +1 | Có | Thắng riêng ngay khi bị chết (treo cổ / kỹ năng) |
| `vampire` | Ma cà rồng | Vampire | -8 | Không (Phase 7) | Phe thứ 3 độc lập, nạn nhân chết vào ngày hôm sau |

### 2.5. Bản Mở Rộng (30 vai — `supported: false` trong MVP, sẵn sàng tra cứu & Phase 7)

- **Wolf Pack (6)**: `big_bad_wolf` (-9), `dire_wolf` (-4), `fruit_wolf` (`null`), `fang_face` (`null`), `wolverine` (`null`), `virginia_woolf` (`null`).
- **Hunting Party (6)**: `alpha_wolf` (`null`), `mystic_seeker` (`null`), `mad_bomber` (-2), `revealer` (`null`), `huntress` (+3), `mentalist` (+6).
- **Urban Legends (6)**: `sasquatch` (`null`), `nostradamus` (`null`), `bloody_mary` (`null`), `leprechaun` (`null`), `chupacabra` (`null`), `wolf_man` (`null`).
- **Night Terrors (6)**: `beholder` (`null`), `count` (`null`), `insomniac` (`null`), `the_thing` (`null`), `dream_wolf` (`null`), `bogeyman` (`null`).
- **Classic Movie Monster (6)**: `frankensteins_monster` (`null`), `the_blob` (`null`), `zombie` (`null`), `dracula` (`null`), `the_mummy` (`null`), `teen_wolf` (`null`).

---

## 3. Tách Biệt Thuộc Tính Trạng Thái Trong Trận (`PlayerRuntimeState`)

Game Engine tuyệt đối không gộp chung phe và quyền hạn. Mỗi người chơi có các trường độc lập:

| Thuộc tính | Ý nghĩa | Ví dụ điển hình |
|---|---|---|
| `originalRoleId` | Lá bài gốc lúc bốc | `cursed`, `drunk`, `doppelganger` |
| `currentRoleId` | Vai trò thực tế hiện tại | `cursed` -> `werewolf` sau khi bị cắn |
| `actualFaction` | Phe thực sự phục vụ điều kiện thắng | `minion` thuộc `werewolf`; `tanner` thuộc `third_party` |
| `seerPerceivedAsWolf` | Kết quả khi Tiên tri (`seer`) soi | `lycan`: `true`; `minion` & `sorceress`: `false`; `cursed` trước cắn: `false`, sau cắn: `true` |
| `recognitionGroup` | Nhóm nhận diện nhau đêm 1 | `wolf_pack` (`werewolf`, `wolf_cub`, `lone_wolf`, `minion`), `masons` (`mason`), `none` (`sorceress`) |
| `canParticipateInWolfAttack` | Quyền bỏ phiếu cắn ban đêm | `werewolf`, `wolf_cub`, `lone_wolf`, `cursed` (sau chuyển hóa): `true`; `minion`, `sorceress`: `false` |
| `winConditions` | Danh sách điều kiện thắng gắn với người chơi | `lone_wolf`: `LAST_SURVIVOR`; `cupid` khác phe: `LOVERS_LAST_STANDING` |
| `temporaryEffects` | Hiệu ứng ngắn hạn / bền vững | `protected_night`, `priest_blessed`, `silenced`, `banished`, `delayed_death`, `cursed_pending_turn`, `in_cult`, `lover_partner_id` |

---

## 4. Thứ Tự Xử Lý Ban Đêm (Night Resolution Pipeline)

Mỗi đêm gồm **1 Vòng Hành Động Chính (`MAIN`)** hoặc **2 Vòng (`MAIN` + `REACTION`)** nếu và chỉ nếu lá **`witch` có mặt trong bộ bài công khai** (luôn chạy đủ 2 vòng bất kể Phù thủy còn sống hay còn thuốc để tránh lộ vai trò).

Thứ tự xử lý nội bộ sau khi kết thúc các lượt ẩn danh:

1. **Initialization & Delayed Tick (Đầu đêm)**:
   - Xử lý chuyển hóa đã hẹn từ đêm trước: `cursed` bị cắn đêm trước chính thức chuyển thành `werewolf` (`actualFaction = 'werewolf'`, `seerPerceivedAsWolf = true`, `canParticipateInWolfAttack = true`, `recognitionGroup = 'wolf_pack'`).
   - Đêm 3: Nếu có `drunk`, rút vai trò thật từ lá bài dự phòng và thông báo riêng cho `drunk` ở lượt của họ.
   - Đánh dấu tử vong theo lịch của `tough_guy` bị Sói cắn từ đêm trước.
2. **Pre-Action Modifiers & Protections (Bảo vệ & Khống chế)**:
   - `bodyguard` bảo vệ mục tiêu (chặn lặp mục tiêu 2 đêm liền, không tự bảo vệ).
   - `priest` ban khiên thánh (1 lần/trận, chặn lần tấn công giết chết tiếp theo trong đêm).
   - `spellcaster` làm câm mục tiêu ngày hôm sau (không lặp lại mục tiêu cũ).
   - `old_hag` trục xuất mục tiêu cho ngày hôm sau (không tự chọn).
   - `troublemaker` đánh dấu ngày mai có 2 phiên treo cổ (1 lần/trận).
3. **Wolf Voting & Attack Declaration (Bầy Sói tấn công)**:
   - Nếu đang chịu hiệu ứng bệnh (`wolfAttackBlockedUntilNight >= night`), toàn bộ phiếu tấn công của Sói bị vô hiệu.
   - Ngược lại, tổng hợp phiếu của các người chơi còn sống có `canParticipateInWolfAttack === true` (tối đa `killSlots`: 1 hoặc 2 nếu Sói con đã kích hoạt nộ).
   - Lưu danh sách nạn nhân Sói dự kiến (`pendingWolfVictims`) để Phù thủy (nếu có trong bộ bài) quan sát ở Vòng 2 (`REACTION`).
4. **Reaction Round (`REACTION` — Vòng Phù Thủy)**:
   - Nếu Phù thủy dùng **Bình cứu (`HEAL`)** lên một nạn nhân trong `pendingWolfVictims`, đánh dấu người đó được cứu và trừ 1 bình cứu.
   - Nếu Phù thủy dùng **Bình độc (`POISON`)** lên một mục tiêu, thêm mục tiêu vào danh sách tấn công bằng độc (độc vượt qua khiên của Bảo vệ, nhưng bị chặn nếu mục tiêu mang khiên Thầy tu theo luật "lần giết tiếp theo bằng mọi cách" — nếu còn khiên Thầy tu thì tiêu hao khiên và sống).
5. **Investigations & Links (Thu thập thông tin & Liên kết)**:
   - `cupid` (Đêm 1): Gắn `loverPartnerId` hai chiều; nếu 2 người yêu khác phe, cập nhật điều kiện thắng riêng `LOVERS_LAST_STANDING`.
   - `doppelganger` (Đêm 1): Đánh dấu mục tiêu nhân bản `doppelgangerTargetId`.
   - `hoodlum` (Đêm 1): Đánh dấu 2 mục tiêu `hoodlumTargetIds`.
   - `seer`, `aura_seer`, `pi`, `sorceress`: Tính kết quả soi dựa trên trạng thái tại đêm đó (Lưu ý: theo thứ tự chuẩn, Tiên tri soi sau bước Sói/Phù thủy nên nếu Kẻ bị nguyền rủa vừa hóa Sói ở bước 1 đầu đêm kế tiếp thì lúc đó Tiên tri mới soi ra Sói).
   - `cult_leader`: Kết nạp mục tiêu vào giáo phái (`inCult = true`).
6. **Death Resolution & Event Queue Cascades (Giải quyết tử vong & Phản ứng dây chuyền)**:
   - Giải quyết tử vong đối với mục tiêu của Sói (trừ phi được Bảo vệ / Khiên Thầy tu / Bình cứu, hoặc là `cursed` lần đầu -> chuyển sang trạng thái chờ hóa Sói, hoặc là `tough_guy` lần đầu -> hẹn chết đêm sau).
   - Giải quyết tử vong đối với bình độc của Phù thủy & nạn nhân hẹn giờ của `tough_guy`.
   - Đẩy `PLAYER_DIED` vào **Event Queue**:
     - Nếu người chết là `diseased` bị Sói cắn: khóa Sói cắn vào đêm `night + 1`.
     - Nếu người chết là `wolf_cub`: tăng `wolfKillSlots` của đêm `night + 1` lên 2.
     - Nếu người chết có `loverPartnerId` còn sống: đẩy tiếp `PLAYER_DIED` cho người yêu (chết do đau tim, bỏ qua khiên Bảo vệ).
     - Nếu người chết là `seer` và còn `apprentice_seer` sống: thăng cấp `apprentice_seer` thành `seer` (`ROLE_CHANGED`).
     - Nếu người chết là mục tiêu của `doppelganger` còn sống: `doppelganger` thừa kế vai trò & phe của nạn nhân (`ROLE_CHANGED`, `FACTION_CHANGED`).
     - Nếu người chết là `hunter`: xếp hàng chờ `PENDING_HUNTER_SHOT` **bắt buộc xử lý trước khi kiểm tra thắng thua**.
7. **Win Condition Check**:
   - Chỉ chạy khi Event Queue rỗng và không còn `PENDING_HUNTER_SHOT`.
8. **Dawn (Bình minh)**:
   - Lọc qua `PublicEventFilter` để tạo thông báo công khai.

---

## 5. Luật Thích Ứng Cho Chế Độ Một Thiết Bị (Single-Device Adaptations)

Các quy tắc sau đây là **luật thích ứng riêng của WolfHost** cho chế độ chuyền 1 điện thoại (khác với luật quản trò trực tiếp bản giấy), được khai báo minh bạch cho người chơi:

1. **Blind Turn System (Lượt ẩn danh đồng đều)**:
   - Thay vì gọi tên nhân vật công khai, hệ thống gọi lần lượt từng người chơi còn sống theo thứ tự xáo trộn mỗi đêm.
   - Nhân vật không có kỹ năng đêm (Dân làng, Thợ săn, Hoàng tử, v.v.) thực hiện **hành động giả** có giao diện, màu sắc trung lập và đồng hồ đếm ngược cố định giống hệt hành động thật.
   - Sau khi xác nhận, màn hình khóa đếm ngược đến hết giờ (có tùy chọn tắt khóa thời gian trong Cài đặt cho mục đích kiểm thử nhanh).
2. **Bỏ phiếu Sói bằng đa số tuần tự**:
   - Thay vì các Sói cùng mở mắt thống nhất trong 1 phút, từng Sói bỏ phiếu bí mật trên lượt của mình.
   - Tùy chọn hiển thị đề xuất của Sói đi trước (nếu bật phối hợp tuần tự).
   - Hòa phiếu được giải quyết theo cấu hình trước trận: mặc định **Chọn ngẫu nhiên (seeded)** giữa các mục tiêu đồng phiếu cao nhất, hoặc **Không giết ai**.
3. **Vòng Phản Ứng của Phù Thủy cố định theo bộ bài công khai**:
   - Nếu `witch` nằm trong danh sách vai trò công khai của trận đấu, mỗi đêm sẽ có 2 vòng Blind Turn cho toàn làng. Nếu không có `witch`, mỗi đêm chỉ có 1 vòng.
4. **Phản ứng của Thợ săn khi tắt "Công bố vai trò khi chết"**:
   - Nếu `revealRoleOnDeath === false`, toàn bộ người vừa chết trong đêm/ngày đều đi qua màn hình "Xác nhận rời trận" có bố cục y hệt nhau (Thợ săn chọn mục tiêu bắn; vai trò khác chọn nghi phạm cuối cùng làm nhiễu) để tránh lộ Thợ săn.
5. **Bỏ phiếu ban ngày bắt buộc ghi nhận từng phiếu khi có vai trò biểu quyết đặc biệt**:
   - Khi trong bộ bài có `mayor`, `idiot` hoặc `pacifist`, chế độ bỏ phiếu luôn yêu cầu ghi nhận từng người (hoặc chọn trực tiếp từng phiếu tại bàn) để hệ thống tự động tính trọng số ×2 của Thị trưởng và kiểm tra điều kiện phiếu của Thằng ngốc / Người yêu hòa bình.

---

## 6. Ma Trận Tương Tác Trọng Yếu

| Cặp tương tác | Hành vi chính xác |
|---|---|
| `seer` + `lycan` | Trả về "Thuộc phe Ma Sói" (`seerPerceivedAsWolf = true`) |
| `seer` + `minion` / `sorceress` | Trả về "Không phải Ma Sói" (`seerPerceivedAsWolf = false`) |
| `seer` + `cursed` | Trước khi hóa Sói: "Không phải Ma Sói"; từ đêm hóa Sói: "Ma Sói" |
| `seer` + `apprentice_seer` | `seer` chết -> `apprentice_seer` nhận vai `seer` từ đêm sau |
| `bodyguard` + `werewolf` | Mục tiêu được bảo vệ sống sót nếu bị Sói cắn |
| `bodyguard` + `witch` (độc) | Độc của Phù thủy xuyên qua Bảo vệ (trừ khi có Khiên Thầy tu) |
| `priest` + `witch` (độc) | Khiên Thầy tu chặn mọi hình thức giết chết 1 lần (bao gồm cả độc & cắn) |
| `witch` + `werewolf` | Phù thủy biết nạn nhân Sói ở vòng `REACTION` và có thể cứu; không tự cứu nếu luật cấm hoặc cho phép theo cấu hình chuẩn (cho phép cứu nạn nhân Sói kể cả chính mình) |
| `werewolf` + `diseased` | `diseased` chết -> Sói không giết được ai đêm kế tiếp (vẫn thực hiện Blind Turn giả) |
| `werewolf` + `cursed` | Lần đầu Sói cắn `cursed`: không chết (trừ khi được bảo vệ/cứu -> vẫn là Dân), nếu đòn cắn chạm đích thì đêm sau hóa Sói |
| `werewolf` + `tough_guy` | Bị cắn đêm N -> sống qua ngày N+1, chết vào đêm N+1 |
| `wolf_cub` + `werewolf` | `wolf_cub` chết -> đêm kế tiếp `wolfKillSlots = 2` |
| `cupid` + `hunter` | Người yêu chết -> người còn lại chết theo; nếu người còn lại là Thợ săn vẫn được kích hoạt bắn cuối |
| `tanner` + Bất kỳ | Chết do treo cổ hoặc kỹ năng đêm -> Tanner đạt điều kiện thắng; vẫn giải quyết nốt Event Queue |
| `prince` + Treo cổ | Lần đầu đủ phiếu treo cổ -> lật bài miễn chết, kết thúc ngay ngày hiện tại |
| `troublemaker` + Ban ngày | Kích hoạt đêm N -> ngày N+1 cho phép tối đa 2 lượt treo cổ liên tiếp |
| `old_hag` + `hunter` | Người bị Phù thủy già đuổi khỏi làng an toàn trước mọi đòn ban ngày (bao gồm đạn Thợ săn) |
