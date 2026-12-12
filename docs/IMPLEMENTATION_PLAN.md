# WolfHost – Lộ Trình Triển Khai & Tiêu Chí Nghiệm Thu (Phase 0 – Phase 9)

## Tổng Quan Tiến Độ

| Phase | Tên Phase | Trạng thái trong bản phát hành hiện tại |
|---|---|---|
| Phase 0 | Nghiên cứu & Đặc tả luật | Hoàn thành |
| Phase 1 | Nền tảng dự án (Vite, TS Strict, PWA, UI Kit) | Hoàn thành |
| Phase 2 | Kho 64 nhân vật & Balance/Deck Builder Engine | Hoàn thành |
| Phase 3 | Core Game Engine (State Machine, Ability, Event Queue, Victory) | Hoàn thành |
| Phase 4 | Single-Device & Blind Turn System (Nhập vai, Bỏ phiếu Sói) | Hoàn thành |
| Phase 5 | Virtual Moderator (Giọng đọc `vi-VN`, Phụ đề, Âm thanh) | Hoàn thành |
| Phase 6 | MVP Release (UI hoàn chỉnh, Snapshot Recovery, Replay, Thống kê thật, Kiểm thử) | Hoàn thành |
| Phase 7 | Nhân vật nâng cao (32 vai trò mở rộng còn lại) | Điểm mở rộng sẵn sàng (`supported: false` -> `true`) |
| Phase 8 | Mô phỏng Monte Carlo bằng Web Workers | Điểm mở rộng sẵn sàng (`GameEngine` thuần TS) |
| Phase 9 | Chia bài điện tử & AI dẫn truyện tùy chọn | Tương lai |

---

## Tiêu Chí Nghiệm Thu Từng Phase

### Phase 0 – Research & Specification
- [x] Lập bảng đầy đủ 64 vai trò từ nguồn tham chiếu Việt hóa & sách luật gốc.
- [x] Phân biệt rõ điểm cân bằng đã xác minh (39 vai) và chưa xác minh (`null` cho 25 vai mở rộng).
- [x] Đặc tả ranh giới thích ứng cho chế độ 1 thiết bị và ma trận tương tác.

### Phase 1 – Project Foundation
- [x] TypeScript Strict (`strict: true`, `noUncheckedIndexedAccess: true`), `0` dùng `any`.
- [x] Hệ thống theme Dark Fantasy Medieval (`#101218`, `#202531`, `#A63D46`, `#C9A66B`, `#6989B5`) với font hỗ trợ dấu tiếng Việt (`Playfair Display` + `Be Vietnam Pro`).
- [x] Cấu hình PWA (`vite-plugin-pwa`) hoạt động offline sau lần tải đầu.

### Phase 2 – Role Database & Deck Builder
- [x] Đầy đủ 64 vai trò tra cứu được tại màn hình Kho nhân vật.
- [x] Bộ gợi ý bài Backtracking + CSP + Weighted Random cho 5–15 người (tối ưu 6 người), hỗ trợ khóa vai trò bắt buộc và kiểm tra số lá vật lý.

### Phase 3 & 4 – Game Engine & Blind Turn System
- [x] Xử lý trọn vẹn 32 vai trò cơ bản, Event Queue dây chuyền, Wolf Voting đa số/hòa, Day Voting Nhanh & Chính xác.
- [x] Không lộ vai trò qua màu sắc, tốc độ bấm, số vòng ban đêm hay thông báo lỗi nhập bài.

### Phase 5 & 6 – Virtual Moderator & MVP Polish
- [x] Đọc lời dẫn tiếng Việt (`vi-VN`) kèm phụ đề luôn hiển thị + âm thanh nền tổng hợp offline.
- [x] Lưu và khôi phục chính xác trạng thái qua IndexedDB (mở lại qua màn hình trung lập `Recovery Curtain`).
- [x] Replay & Thống kê sử dụng 100% dữ liệu thực từ các trận đã hoàn tất.
- [x] Đạt 100% kiểm thử Vitest + `fast-check` + kiểm thử trực tiếp 1 trận 6 người trên trình duyệt.

---

## MVP Checklist (18/18 Hạng Mục)

1. Thiết lập trận 5–15 người
2. Quản lý danh sách và vị trí ngồi
3. Kho nhân vật cơ bản (và tra cứu toàn bộ 64 vai)
4. Gợi ý tổ hợp cân bằng
5. Tạo tổ hợp tùy chỉnh
6. Nhập nhân vật bí mật từ bài vật lý
7. Blind Turn System
8. Xử lý nhiều Sói cùng tấn công
9. Game Engine ngày và đêm
10. Ability Engine
11. Xử lý kỹ năng chết dây chuyền
12. Quản trò bằng giọng nói tiếng Việt
13. Nhạc nền và hiệu ứng
14. Thảo luận và bỏ phiếu (Nhanh & Chính xác)
15. Điều kiện chiến thắng (bao gồm Phe thứ 3 & thắng đồng thời)
16. Lưu và khôi phục trận
17. PWA và chơi offline
18. Kiểm thử thực tế quy trình nhóm 6 người
