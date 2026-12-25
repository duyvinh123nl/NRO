# Kiến Trúc & Bản Đồ Dự Án — Ngọc Rồng Thế Giới Mở (2D Top-Down)

> Đọc file này đầu tiên ở mỗi tab chat mới để nắm toàn bộ cấu trúc mà không cần quét hàng chục nghìn dòng code.

## 1. Quy trình làm việc 4 Tab (Tiết kiệm Token)
Mở riêng từng cuộc chat theo mục tiêu, làm việc trên nhánh `dev` và chỉ merge vào `main` (deploy Render) khi đã test ổn:
1. **Tab Update (Tính năng mới):** Map, quái, boss, sự kiện, trang bị, cốt truyện.
2. **Tab Bugfix (Sửa lỗi):** Kèm ảnh chụp/log lỗi, sửa đúng chỗ nhỏ nhất.
3. **Tab UI / Đồ họa:** HUD, CSS, sprite sheet, icon, hiệu ứng `pixelfx.ts`.
4. **Tab Bảo mật & Backend:** `server/`, xác thực server-authoritative, Postgres/Cloud save, chống gian lận.

## 2. Bản đồ File hiện tại
- **Entry & Build:** [index.html](index.html), [src/main.ts](src/main.ts), [package.json](package.json), [render.yaml](render.yaml)
- **Kiểu dữ liệu chung:** [src/types.ts](src/types.ts) *(luôn đọc trước khi sửa data/state)*
- **Dữ liệu game (`src/data/`):**
  - `gameData.ts`: 4 tộc (Xayda · Namek · Trái Đất · Frieza), 37 kỹ năng, cốt truyện 12 chương, thoại NPC, trứng đệ tử, re-exports.
  - `equipmentData.ts`: 58 trang bị (Tân Thủ → Hủy Diệt · 4 Set Kích Hoạt · Cải trang · Bông tai Porata C1–C3) + `DROP_TABLES`.
  - `powerTiers.ts` & `powerGainSystem.ts`: 12 mốc Sức mạnh + mốc Đệ tử + công thức nhận SM/TN theo đòn đánh, chia sẻ Đệ tử, Bùa TNSM.
  - `dropBalance.ts`: Bảng tỉ lệ drop Quái thường · Tinh anh · Mini-Boss · Boss Thế Giới + Pity & Anti-Low-Level farming.
  - `skillProgression.ts`: Mở khóa chiêu theo mốc SM (Hardcore), nâng Level 1–7, Thông thạo 0–100%, tooltip gọn.
  - `mentorTreeData.ts`: Truyền Thụ Võ Đạo 4 nhánh (Đỡ Đòn · Cận Chiến · Khí Công · Hỗ Trợ/Đệ Tử), 4 Keystone, tối đa 70 điểm.
  - `npcDialogues.ts`: Hội thoại & hành động tương tác 12 NPC (6 NPC Đợt 1 + 6 NPC Đợt 2), lọc theo tộc, bậc SM và trạng thái nhiệm vụ.
  - `mobBestiary.ts`: Từ điển quái vật & Boss Trái Đất (Bậc 1–7) + khung Bậc 8–12, `ZONE_MOB_ROSTERS`, `ELITE_MODIFIER`, `getMobStatsForZone`.
  - `discipleProfiles.ts`: Hệ số phân hóa 7 đệ tử (4 Đệ tử nhí + Mabư Jin · Broly · Super Buu).
  - `worldMapData.ts`: Bản đồ 4 hành tinh (Trái Đất 13 khu · Namek · Xayda & Frieza · Thánh Địa Vũ Trụ) + tọa độ & đường nối.
  - `earthWorldBlueprint.ts`: Bản quy hoạch tổng thể toàn hành tinh Trái Đất 13 ô chuẩn 16:9 (`560 × 315`), đa giác Đại Lục liền khối 10 ô (`EARTH_MAINLAND_POLYGON`), mảng màu sinh thái (`EARTH_MAINLAND_BIOMES`) & bảng tọa độ 13 ô (`EARTH_ZONE_SLOTS`).
  - `earthZoneLayouts.ts`: Thế Giới Mở Trái Đất — các khu vẽ tay liền khối (`kame_island`, `village_aru`, `village_arrival`, `paozu_forest`, `karin_tower`), `landShape`, `cliffPolys`, props/sway/collideR, NPC, quái/boss theo bậc.
  - `systems/zoneSystem.ts`: Renderer & vật lý Thế Giới Mở Trái Đất — `renderEarthWorldGround` (đại dương động + đất/đảo viewport culling + đường đất), `isPointOnEarthLand`, `getEarthZoneAt`, `clampEarthWalkPosition` (kẹt mượt bờ biển), `resolveEarthWorldCollisions`, `renderEarthSeaHint` (`✈ Bấm [F] để bay vượt biển`), `drawZoneProp` (bóng đổ + gió sway + mờ 0.45 khi khuất), `drawZoneNpc`, `buildZoneMobs`.
  - `systems/mobBestiarySystem.ts`: Spawn quái/boss theo `ZONE_MOB_ROSTERS` (quy đổi px→world units, kẹp đất liền & ngoài vùng an toàn NPC), hồi sinh Siêu Quái (Elite), 5 kiểu AI (`passive`, `melee_chase`, `charger`, `ranged_ki`, `boss_pattern`), vẽ hào quang Elite/Boss & cảnh báo đỏ mặt đất.
- **Engine (`src/engine/`):**
  - `worldAssets.ts`: Toàn bộ manifest/cache/preloader sprite 4 tộc, 7 đệ tử, quái, VFX, map assets (~1.1k dòng).
  - `worldTypes.ts`: Kiểu dữ liệu thực thể Canvas (`MobEntity`, `Projectile`, `RemotePlayerView`, `THEMES`).
  - `characterPreview.ts`: `CharacterPreview2D` dựng nhân vật & đệ tử trong modal Túi đồ / Thời trang / Đệ tử.
  - `systems/zoneSystem.ts`: Renderer Thế Giới Mở liền mạch (biển, sóng, props Y-sort, đi bộ/bay vượt biển).
  - `systems/mobBestiarySystem.ts`: Spawn quái theo `mobBestiary.ts`, Siêu Quái (Elite), 5 kiểu AI & Boss AoE.
  - `systems/combatSkillsSystem.ts`: Chiêu thức 4 tộc, trạng thái skill, biến hình, Ki beam (~2.1k dòng).
  - `systems/entityRenderSystem.ts`: Vẽ quái, đệ tử, người chơi online, cây cối, aim indicator (~1.85k dòng).
  - `systems/playerRenderSystem.ts`: Vẽ nhân vật chính 4 tộc, bay 4 hướng, buff FX (~2.0k dòng).
  - `world2d.ts` *(~9.5k dòng — đã tách gọn từ 15.3k dòng)*: core loop, input, vật lý, đệ tử, túi đồ, loot.
  - `pixelfx.ts`: hiệu ứng Ki procedural.
  - `sound.ts`: âm thanh Web Audio API.
- **Giao diện (`src/ui/`):**
  - `hud.ts` *(~3.7k dòng — đã tách gọn từ 6.2k dòng)* & `styles.css`: HUD màn hình chơi, thanh HP/KI/Skill, Chat, Minimap, Target Frame, Auth/BXH.
  - `panels/`: `loginFlow.ts` (Đăng nhập/Đăng ký · Chọn & Tạo tối đa 4 nhân vật · responsive PC/Mobile), `inventoryPanel.ts` (Túi đồ · Chỉ số · Thời trang · Đệ tử), `mentorPanel.ts` (Truyền Thụ), `worldMapPanel.ts` (Bản đồ `M`), `autoPanel.ts` (Cài đặt Auto), `npcDialoguePanel.ts` (Hộp thoại NPC), `mobileControls.ts` (Joystick cảm ứng 8 hướng · cụm nút chiến đấu đa chạm · nhắc xoay ngang), `uiHelpers.ts`.
- **Multiplayer & Backend:**
  - `src/net/multiplayer.ts`: Client REST + Socket.IO (dev → `localhost:3001`, prod → `window.location.origin`).
  - `server/index.ts`, `server/db.ts`: Express 5 + Socket.IO + lưu tài khoản + serve `dist/` khi deploy.
- **Tài nguyên (`public/assets/`):**
  - `sprites/{saiyan,namek,earth,frieza,frieza_golden}/`: sprite 4 hành tinh + bay 4 hướng.
  - `sprites/disciples/{earth,saiyan,namek,frieza,mabuu_jin,broly,super_buu}/`: đủ 7 bộ sprite đệ tử (`walk_down/up/right`, `combat`, `portrait`).
  - `ui/gear/`: 58 icon PNG trang bị (`96×96`).
  - `maps/`: 4 ảnh nền bản đồ thế giới 16:9 (`map_earth.jpg`, `map_namek.jpg`, `map_frieza_saiyan.jpg`, `map_divine.jpg`).

## 3. Lộ trình Tách Module (khi rảnh trên nhánh `dev`)
- Tách `world2d.ts` → `src/engine/systems/{discipleSystem.ts, inventorySystem.ts, combatSystem.ts, mobSystem.ts}`.
- Tách `hud.ts` → `src/ui/panels/{inventoryPanel.ts, disciplePanel.ts, worldMapPanel.ts, authPanel.ts}`.

## 4. Lệnh kiểm tra bắt buộc (Windows PowerShell 5.1)
- Kiểm tra TypeScript (0 lỗi): `.\node_modules\.bin\tsc.cmd --noEmit`
- Build production: `npm.cmd run build`
- Chạy dev: `npm.cmd run dev` (5173) & `npm.cmd run server` (3001)
