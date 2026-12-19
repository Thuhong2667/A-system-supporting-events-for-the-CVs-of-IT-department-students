# User Flow - Đề tài 9 (MVP)

## Phạm vi MVP
- Đối tượng chính: sinh viên năm 2–3 CNTT (persona Khang/Vy).
- Giai đoạn đầu: chỉ **Kỹ thuật phần mềm (SE)** có dữ liệu; 7 ngành + Năm 1/Năm 4 để "Đang cập nhật".
- Nền tảng: web tĩnh **1 trang / 3 file** (`index.html`, `style.css`, `script.js`), không backend.
- Luồng 3 màn: **chọn ngành + năm → đề xuất & thêm/bớt kỹ năng → trang chính**.

## 8 chuyên ngành (đã chốt tên)
1. `se`  - Kỹ thuật phần mềm (Software Engineering) *(làm trước)*
2. `cs`  - Khoa học máy tính (Computer Science)
3. `is`  - Hệ thống thông tin (Information Systems)
4. `net` - Mạng máy tính và Truyền thông dữ liệu
5. `sec` - An toàn thông tin / An ninh mạng (Cyber Security)
6. `ai`  - Trí tuệ nhân tạo (Artificial Intelligence)
7. `ds`  - Khoa học dữ liệu (Data Science)
8. `ce`  - Kỹ thuật máy tính (Computer Engineering)

## Luồng chính

### F1 - Chọn chuyên ngành + năm học
1. User mở trang → màn **01** hiện: 8 chuyên ngành + 4 năm học.
2. User chọn ngành (`se`) và năm (`2` hoặc `3`).
3. Hệ thống lưu lựa chọn vào `localStorage` ngay (giữ khi reload).
4. Bấm **"Đề xuất lộ trình →"** → sang màn 02.
5. Ngành/năm chưa có dữ liệu: nút bị disable, hiện "Đang cập nhật" (không lỗi, không trang trống).

**Kết quả:** hệ thống có đủ 2 tham số `major` + `year` để lọc lộ trình.

### F2 - Đề xuất lộ trình, thêm/bớt kỹ năng
1. Hệ thống lọc thẻ: `majors` chứa `major` **và** mốc có `year >= year`.
   - Năm 2 → `HK3 · HK4 · HK5 · HK6`; Năm 3 → `HK5 · HK6`.
2. Mỗi mốc hiện 2–3 thẻ cốt lõi: tên, loại (`skill`/`cert`/`req`), mô tả "đủ khi…", link.
3. **Bớt:** user bấm `✕` trên thẻ → id thêm vào `state.hidden`, thẻ biến mất khỏi lộ trình.
4. **Thêm:** user nhập tên kỹ năng, chọn mốc, bấm `+ Thêm` → tạo thẻ `custom-${timestamp}` thuộc ngành hiện tại, thêm vào `state.custom`.
5. Bấm **"Vào trang chính →"** → lưu `setupDone = true`, sang màn 03.

**Kết quả:** user có lộ trình cá nhân hóa, không bị áp danh sách cố định. (Pain của Vy: "lưu cả đống roadmap mà nhìn đâu cũng thiếu" → tự cắt bớt cho vừa mình.)

### F3 - Trang chính: tick tiến độ
1. Màn **03** hiện lộ trình đã chỉnh, tiêu đề "Kỹ thuật phần mềm · Năm X".
2. User tick checkbox "Đã đạt" → id thêm vào `state.done`.
3. Thanh tiến độ cập nhật: `đã đạt / tổng thẻ`, hiển thị %; danh sách "Đã đạt" liệt kê `mốc · tên thẻ`.
4. Mọi thay đổi lưu vào `localStorage` key `roadmap-cntt-state`; reload vẫn giữ.
5. Reload lần sau: nếu `setupDone === true` → vào thẳng trang chính (không phải làm lại từ đầu).

**Kết quả:** user thấy tiến bộ tích lũy, giảm lo âu "học mãi không thấy xong" (pain của Vy).

### F4 - Chỉnh sửa / đổi lựa chọn
1. Từ trang chính, bấm **"✎ Chỉnh sửa lộ trình"** → về màn 02, giữ nguyên thẻ đã thêm/bớt/tick.
2. Từ màn 02, bấm **"← Đổi ngành / năm"** → về màn 01, đổi tham số rồi đề xuất lại.
3. Thẻ dùng chung giữa các ngành (ví dụ `sql`) giữ trạng thái tick theo `id`.

**Kết quả:** đổi định hướng không mất tiến độ đã tích lũy.

## Luồng lỗi / biên tối thiểu
- `localStorage` không đọc được: trang vẫn chạy, chỉ mất lưu (không chặn xem lộ trình).
- Link thẻ trống: ẩn nút "Tài liệu" (không render link rỗng).
- Dữ liệu ngành/năm rỗng: nút disabled + "Đang cập nhật", gợi ý SE/Năm 2.
- Bớt thẻ đang tick: id được xóa khỏi cả `hidden` lẫn `done` để % không lệch.

## Cấu trúc dữ liệu

```js
// 1 thẻ
{ id: "git", name: "Git & GitHub", type: "skill", milestone: "HK3",
  majors: ["se"], desc: "Đủ khi tạo được repo, commit, push đúng hạn.", link: "..." }

// 1 mốc
HK3: { year: 2, label: "Năm 2 · học kỳ 1" }
HK4: { year: 2, label: "Năm 2 · học kỳ 2" }
HK5: { year: 3, label: "Năm 3 · học kỳ 1" }
HK6: { year: 3, label: "Năm 3 · học kỳ 2" }

// state lưu trong localStorage
{ major: "se", year: 2, setupDone: false, done: [], hidden: [], custom: [] }
```

Lọc lộ trình: `cards.filter(c => c.majors.includes(major) && !hidden.includes(c.id) && yearOf(c.milestone) >= year)` — một biểu thức.

`shortcut: "CSDL" là mảng object trong script.js; đủ cho MVP 1 ngành. Trần: khi cần multi-user / đóng góp nội dung / lưu tiến độ cloud thì tách sang JSON riêng hoặc backend.`
