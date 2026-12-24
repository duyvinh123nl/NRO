# CLAUDE.md — Hướng dẫn cho Claude Code (Ngọc Rồng Thế Giới Mở)

1. **Đọc `docs/ARCHITECTURE.md` đầu tiên** để biết vị trí từng module, tránh quét thừa toàn bộ `world2d.ts` (13.7k dòng) hay `hud.ts` (3.7k dòng).
2. **Làm việc trên nhánh `dev`** cho mọi tính năng mới / sửa bug; chỉ merge vào `main` khi đã test ổn và `npm.cmd run build` đạt **0 lỗi**.
3. **Phong cách code gọn (Ponytail):** sửa tối thiểu đúng chỗ cần sửa, không tạo abstraction/wrapper thừa, luôn kiểm tra `.\node_modules\.bin\tsc.cmd --noEmit` đạt **0 lỗi** trước khi báo xong.
4. **Môi trường Windows PowerShell 5.1:** dùng `;` thay vì `&&`.
5. **Tiếng Việt chuẩn Dragon Ball / Ngọc Rồng Online** cho mọi tên chiêu thức, vật phẩm, nhiệm vụ, thoại NPC và thông báo UI.
