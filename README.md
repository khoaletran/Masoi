# WolfHost – Quản Trò Ma Sói Tự Động

Progressive Web App quản trò Ma Sói tự động dành cho nhóm chơi trực tiếp bằng bộ bài vật lý **Ultimate Werewolf Deluxe Edition (92 lá)** trên **một thiết bị duy nhất**.

## Tính Năng Cốt Lõi (Phase 0 – Phase 6 MVP)

- **Thiết lập trận 5–15 người (tối ưu nhóm 6 người)**: Danh sách người chơi kèm thứ tự ghế ngồi (phục vụ Thám tử), 3 phong cách chơi (Cơ bản, Chiến thuật, Hỗn loạn), mức kinh nghiệm và cấu hình luật chi tiết.
- **Kho 64 nhân vật & Bộ gợi ý cân bằng**: Đầy đủ 64 vai trò thuộc 9 nhóm từ tài liệu tham chiếu; 32 vai trò cơ bản được triển khai đầy đủ logic. Thuật toán Backtracking + CSP + Weighted Random đề xuất 3–5 tổ hợp cân bằng kèm trình kiểm tra thủ công và quản lý kho bài 92 lá.
- **Nhập vai bí mật & Blind Turn System**: Chuyền 1 máy an toàn, tất cả người chơi đều thao tác thật hoặc giả với giao diện trung lập đồng nhất, đồng hồ khóa lượt, không lộ vai qua màu sắc hay tốc độ bấm.
- **Phối hợp nhiều Sói & Engine hướng sự kiện**: Hỗ trợ Sói bỏ phiếu đa số/hòa phiếu, Phù thủy phản ứng vòng 2, phản ứng chết dây chuyền (Thợ săn, Cupid, Sói con, Kẻ bị nguyền rủa, Người bệnh, Người cứng cỏi, Nhân bản, Say rượu, v.v.), bỏ phiếu ban ngày Nhanh & Chính xác.
- **Quản trò tiếng Việt & Offline PWA**: Giọng đọc Web Speech API (`vi-VN`) kèm phụ đề luôn hiển thị, âm thanh tổng hợp offline (Web Audio API), lưu snapshot liên tục bằng IndexedDB (`Dexie.js`) và khôi phục qua màn hình trung lập.

## Cài Đặt & Chạy Dự Án

```bash
npm install
npm run dev
```

## Kiểm Tra Chất Lượng & Build

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Xem thêm tài liệu chi tiết tại [docs/RULES_SPEC.md](docs/RULES_SPEC.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), và [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).
