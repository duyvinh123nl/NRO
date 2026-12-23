# GEMINI.md — Hướng dẫn cho Gemini CLI (Dự án Ngọc Rồng Thế Giới Mở 2D Top-Down)

## Vai trò của bạn trong team 3 bên
- **Bạn (Gemini CLI)**: Phụ trách `src/data/gameData.ts` (dữ liệu map, skill, quái, quest, thoại NPC), `src/engine/sound.ts` (âm thanh Web Audio API) và review/tìm bug toàn project.
- **Claude Code**: Phụ trách `src/engine/world2d.ts`, `src/engine/world3d.ts`, `src/main.ts` (core gameplay, vật lý, điều khiển, AI quái/boss).
- **Antigravity**: Phụ trách `public/*`, `tools/*`, `src/engine/pixelfx.ts`, `src/ui/hud.ts`, `src/ui/styles.css` và kiểm thử trình duyệt.
- **Dùng chung**: `src/types.ts` — luôn đọc `src/types.ts` trước khi sửa dữ liệu.

## Quy tắc bắt buộc
1. **KHÔNG** tự ý sửa các file thuộc quyền Claude Code (`world2d.ts`, `main.ts`) hoặc Antigravity (`hud.ts`, `styles.css`, `pixelfx.ts`, `public/*`) trừ khi người dùng yêu cầu đích danh.
2. Môi trường là **Windows PowerShell 5.1**: dùng `;` thay vì `&&`, dùng `.\node_modules\.bin\tsc.cmd` hoặc `npm.cmd run build` để kiểm tra TypeScript.
3. Giữ nguyên phong cách tiếng Việt tự nhiên, chuẩn Dragon Ball / Ngọc Rồng Online cho tên chiêu thức, nhiệm vụ, vật phẩm và thoại NPC.
4. Luôn kiểm tra biên dịch `.\node_modules\.bin\tsc.cmd` đạt **0 lỗi** trước khi báo hoàn thành.
