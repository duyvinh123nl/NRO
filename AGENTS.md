# AGENTS.md — Hướng dẫn cho OpenCode (Dự án Ngọc Rồng Thế Giới Mở 2D Top-Down)

> **Đọc `docs/ARCHITECTURE.md` đầu tiên** trước khi mở các file lớn để tiết kiệm token và nắm đúng cấu trúc.

## 1. Phân chia vai trò (tránh xung đột file)
- **OpenCode (Bạn):** Phụ trách chính phần code gameplay (`src/engine/world2d.ts`, `src/main.ts`, `server/`), tính năng mới & refactor — ưu tiên tạo **module mới** trong `src/engine/systems/*`, `src/data/*`, hoặc `src/ui/panels/*` thay vì viết phình thêm `world2d.ts` (~14k dòng) hay `hud.ts` (~4k dòng).
- **Antigravity:** UI/CSS (`src/ui/hud.ts`, `src/ui/styles.css`), tách sprite/icon trong `public/assets/*`, kiểm thử trình duyệt & điều phối.
- **Gemini Web:** Thiết kế cân bằng số liệu & vẽ ảnh tài nguyên.
- **Dùng chung:** `src/types.ts` — luôn đọc trước khi sửa data/state.

## 2. Quy tắc bắt buộc
1. **Môi trường Windows PowerShell 5.1:**
   - Dùng `;` thay vì `&&`.
   - Kiểm tra TypeScript: `.\node_modules\.bin\tsc.cmd --noEmit` (phải đạt **0 lỗi** trước khi báo xong).
   - Build production: `npm.cmd run build`.
2. **Git:** Đang làm việc trên nhánh `dev` — KHÔNG tự ý `git push` hay đổi sang `main` nếu người dùng không yêu cầu.
3. **Ngôn ngữ & Phong cách:** Giữ nguyên tiếng Việt tự nhiên, chuẩn Dragon Ball / Ngọc Rồng Online cho tên chiêu thức, bản đồ, quái, boss, trang bị, NPC.
4. **Gọn nhẹ (Ponytail):** Làm thay đổi nhỏ nhất giải quyết trọn vẹn yêu cầu; không viết code thừa, không đập đi làm lại phần đang chạy ổn.
5. **Cập nhật bản đồ dự án:** Khi tạo file module mới trong `src/data/`, `src/engine/systems/`, hoặc `src/ui/panels/`, thêm 1 dòng tóm tắt vào `docs/ARCHITECTURE.md`.
