# WolfHost – Kiến Trúc Hệ Thống

## 1. Tổng Quan Kiến Trúc Phân Lớp

WolfHost áp dụng kiến trúc 4 lớp theo hướng Domain-Driven, đảm bảo **Domain Layer hoàn toàn độc lập với React, DOM và IndexedDB** để có thể chạy kiểm thử đơn vị, kiểm thử thuộc tính (`fast-check`) và mô phỏng hàng nghìn ván trực tiếp bằng Node/Web Workers.

```
+-------------------------------------------------------------------+
|                        PRESENTATION LAYER                         |
|   React 19 · Tailwind CSS v4 · Motion · Bespoke Medieval UI Kit   |
|   Screens: Home, Setup, DeckBuilder, Deal, RoleInput, Play,       |
|            Replay, Encyclopedia, Statistics, Settings             |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                        APPLICATION LAYER                          |
|   XState v5 (gameMachine) · Zustand (useAppStore) · Custom Hooks  |
|   (WakeLock, NavigationGuard, CountdownTimers)                    |
+---------------------------------+---------------------------------+
                                  |
                 +----------------+----------------+
                 v                                 v
+---------------------------------+  +------------------------------+
|          DOMAIN LAYER           |  |     INFRASTRUCTURE LAYER     |
|   (100% Pure TypeScript)        |  |   Dexie.js (IndexedDB)       |
|   - types & Zod schemas         |  |   SpeechEngine (vi-VN TTS)   |
|   - SeededRandom (Mulberry32)   |  |   AudioEngine (Web Audio)    |
|   - Balance Engine (CSP/Scorer) |  |   VitePWA (Service Worker)   |
|   - Blind Turn Engine           |  +------------------------------+
|   - Ability & Interaction Engine|
|   - Event Queue & Invariants    |
|   - Wolf & Day Voting Engines   |
|   - Win Condition Engine        |
|   - PublicEventFilter           |
+---------------------------------+
```

---

## 2. Ranh Giới Bảo Mật Thông Tin (`PublicEventFilter` & Blind Turn)

Vì toàn bộ người chơi dùng chung **một điện thoại duy nhất**, ranh giới dữ liệu bí mật được thiết kế nghiêm ngặt:

1. **Màn hình công khai (Night Intro, Dawn, Discussion, Voting, Recovery Curtain)** chỉ nhận dữ liệu đi qua `filterPublicEvents()` và projector công khai (`PublicMatchView`). Tuyệt đối không truyền danh sách vai trò thật, phiếu của Sói, kết quả soi Tiên tri hay trạng thái thuốc Phù thủy xuống các component công khai.
2. **Màn hình lượt ẩn danh (`BlindTurnHandoff`, `PrivateActionScreen`, `PrivateResultScreen`)**:
   - Chỉ sử dụng bảng màu trung lập (`#101218`, `#202531`, `#C9A66B`). Nghiêm cấm dùng màu nhận diện phe (`#A63D46` / `#6989B5`) trong lúc chơi ban đêm.
   - Thời gian thao tác cố định + trạng thái khóa sau khi bấm Xác nhận (`strictBlindTimer`) giúp ngăn lộ vai qua tốc độ bấm.
   - Bố cục hành động thật và hành động giả đồng nhất hoàn toàn về cấu trúc thẻ, số nút bấm và bước xác nhận.
   - Tắt hoàn toàn âm thanh click và rung (`navigator.vibrate` không bao giờ được gọi trong lượt ẩn danh).
3. **Khôi phục trận đấu (`Recovery Curtain`)**:
   - Khi tải lại trang hoặc mở lại PWA, `GameRepository.loadActiveSession()` khôi phục snapshot từ IndexedDB và luôn đặt cờ `requiresRecoveryCurtain: true`, buộc ứng dụng hiển thị màn hình trung lập chờ xác nhận người đang cầm máy trước khi hiển thị bất kỳ dữ liệu cá nhân nào.

---

## 3. Quyết Định Công Nghệ & Thư Viện

| Thành phần | Lựa chọn triển khai | Lý do kỹ thuật |
|---|---|---|
| Build & Bundler | Vite 8 + `@vitejs/plugin-react` + `vite-plugin-pwa` 2.x | Khởi động nhanh, hỗ trợ offline Service Worker & installable PWA |
| Styling & UI | Tailwind CSS v4 (`@tailwindcss/vite`) + Bespoke Medieval UI Kit (`src/components/ui/`) + `lucide-react` + `motion` | Đảm bảo kiểm soát tuyệt đối màu sắc trung lập trên Blind Turn Screen, tránh CSS bloat từ HeroUI và dễ áp dụng thẩm mỹ Dark Fantasy Medieval |
| State Machine | XState v5 | Quản lý luồng chuyển pha chặt chẽ (Setup -> Registration -> Night Blind Loops -> Dawn -> Reactions -> Day -> Voting -> GameOver) |
| App State | Zustand 5 + Zod 4 | Lưu cấu hình, điều phối audio/TTS và kiểm tra schema khi đọc/ghi IndexedDB |
| Local Storage | IndexedDB qua Dexie.js 4 | Lưu trữ bền vững `gameSessions`, `snapshots`, `gameEvents`, `cardInventory`, `settings`, `statistics` ngay cả khi offline |
| Audio & Voice | Web Audio API Procedural Synth + Howler.js adapter + Web Speech API (`vi-VN`) | Hoạt động 100% offline không phụ thuộc file MP3 bên ngoài hoặc server TTS trả phí; luôn hiển thị phụ đề song song |
| Testing | Vitest 5 + `fast-check` 4 + `fake-indexeddb` | Kiểm thử luật chơi thuần TypeScript, invariant ngẫu nhiên hóa, và phục hồi snapshot IndexedDB |

---

## 4. Cấu Trúc Thư Mục Thực Tế

```
/
├── docs/                       # Tài liệu Phase 0 (RULES_SPEC, ARCHITECTURE, IMPLEMENTATION_PLAN)
├── public/
│   ├── backgrounds/            # Ảnh nền Dark Fantasy tự tạo (night_village.png, dawn_village.png)
│   ├── icons/                  # Biểu tượng PWA & WolfHost SVG mark
│   └── _redirects              # SPA fallback cho Cloudflare Pages
├── src/
│   ├── app/                    # Router, AppProviders, ErrorBoundary
│   ├── application/            # XState machine & Zustand stores
│   ├── components/             # UI Kit trung lập & Dark Fantasy (Button, Card, TimerRing, RoleGlyph...)
│   ├── data/                   # 64 vai trò, deck presets, kho lời dẫn tiếng Việt 5 phong cách
│   ├── domain/                 # Pure TypeScript Game Engine (zero React/browser imports)
│   ├── features/               # Các màn hình nghiệp vụ (setup, deck-builder, role-input, play, replay, stats...)
│   ├── hooks/                  # useWakeLock, useNavigationGuard
│   └── infrastructure/         # Dexie DB, GameRepository, SpeechEngine, AudioEngine
├── tests/
│   ├── unit/                   # Kiểm thử luật, cân bằng, bảo mật Blind Turn, property-based tests
│   └── integration/            # Kiểm thử lưu và khôi phục IndexedDB
├── index.html
├── vite.config.ts
├── vitest.config.ts
└── vercel.json
```
