# Todo App — Ứng dụng Quản lý Công việc (Node.js + Express + MongoDB + ReactJS)

Ứng dụng quản lý công việc trên nền tảng Web được triển khai theo yêu cầu bài tập `BT_TRIENKHAI.pdf`, bao gồm đầy đủ Backend (Node.js + Express + Mongoose) và Frontend (ReactJS + Vite).

## 1. Cấu trúc thư mục

```text
2612/
├── BE/                         # Backend (Node.js + Express + MongoDB)
│   ├── src/
│   │   ├── config/db.js        # Kết nối MongoDB
│   │   ├── models/Task.js      # Schema công việc (title, description, createdAt, deadline, priority, isCompleted)
│   │   ├── controllers/        # Xử lý CRUD, lọc, đổi trạng thái, thống kê
│   │   ├── routes/             # Khai báo REST API endpoints
│   │   ├── middleware/         # Xử lý lỗi & 404
│   │   ├── app.js              # Cấu hình Express & CORS
│   │   ├── server.js           # Entry point khởi chạy server
│   │   └── seed.js             # Tạo dữ liệu mẫu vào MongoDB
│   ├── .env                    # Biến môi trường local (không commit)
│   ├── .env.example            # Mẫu biến môi trường
│   └── package.json
├── FE/                         # Frontend (ReactJS + Vite)
│   ├── src/
│   │   ├── services/taskApi.js # Kết nối API Backend qua Axios
│   │   ├── utils/dateUtils.js  # Định dạng ngày giờ & trạng thái quá hạn
│   │   ├── components/         # Sidebar, StatsGrid, FilterBar, TaskBoard, TaskList, TaskModal, DeleteConfirmModal, Toast
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env                    # Biến môi trường local (không commit)
│   ├── .env.example            # Mẫu biến môi trường
│   ├── vercel.json             # Cấu hình SPA rewrite khi deploy Vercel
│   └── package.json
├── render.yaml                 # Cấu hình triển khai Backend trên Render
└── README.md
```

## 2. Chức năng đã hoàn thiện

1. **Thêm công việc**: Nhập tên công việc, mô tả, hạn hoàn thành, mức độ ưu tiên (`Low`, `Medium`, `High`), kiểm tra dữ liệu ở cả FE và BE rồi lưu vào MongoDB.
2. **Hiển thị danh sách công việc**: Hỗ trợ cả **chế độ Bảng (Board)** và **chế độ Danh sách (Table)** hiển thị đầy đủ Tên công việc, Mô tả, Ngày tạo, Hạn hoàn thành, Mức độ ưu tiên và Trạng thái.
3. **Cập nhật công việc**: Chỉnh sửa tên, mô tả, hạn hoàn thành và mức độ ưu tiên.
4. **Xóa công việc**: Hộp thoại xác nhận trước khi xóa vĩnh viễn khỏi MongoDB.
5. **Đánh dấu hoàn thành**: Chuyển đổi qua lại giữa `Đã hoàn thành` và `Chưa hoàn thành` (`PATCH /api/tasks/:id/toggle`).
6. **Lọc & tìm kiếm công việc**: Lọc theo *Tất cả*, *Đã hoàn thành*, *Chưa hoàn thành*, *Mức ưu tiên cao*, *Đã quá hạn*, kèm lọc phụ theo mức ưu tiên, tìm kiếm theo từ khóa và sắp xếp.
7. **Thống kê công việc**: Tự động cập nhật Tổng số công việc, Số công việc hoàn thành, Số công việc chưa hoàn thành và Số công việc quá hạn.

## 3. Danh sách API Backend

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/health` | Kiểm tra trạng thái hoạt động của Backend |
| `GET` | `/api/tasks` | Lấy danh sách công việc (hỗ trợ `?filter=all\|completed\|incomplete\|high\|overdue&priority=Low\|Medium\|High&search=...&sort=...`) |
| `GET` | `/api/tasks/stats` | Lấy thống kê tổng số, hoàn thành, chưa hoàn thành, quá hạn |
| `GET` | `/api/tasks/:id` | Lấy chi tiết 1 công việc |
| `POST` | `/api/tasks` | Thêm công việc mới |
| `PUT` | `/api/tasks/:id` | Cập nhật công việc |
| `PATCH` | `/api/tasks/:id/toggle` | Đổi trạng thái hoàn thành / chưa hoàn thành |
| `DELETE` | `/api/tasks/:id` | Xóa công việc |

## 4. Chạy dự án ở môi trường Local (MongoDB Atlas)

### Bước 1: Kiểm tra biến môi trường
- Sao chép `BE/.env.example` thành `BE/.env` nếu chưa có, rồi điền URI Atlas thật để kết nối database `2612`:
  ```env
  PORT=5000
  MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/2612?retryWrites=true&w=majority
  CLIENT_URL=http://localhost:5173
  ```
  Thêm IP máy hiện tại vào **Network Access** của Atlas. MongoDB Compass là công cụ quản lý DB; có thể dùng Compass để xem dữ liệu trên Atlas. Nếu muốn dùng MongoDB cài trên máy, đổi URI thành `mongodb://127.0.0.1:27017/2612`.
- Sao chép `FE/.env.example` thành `FE/.env` nếu chưa có:
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### Bước 2: Khởi chạy Backend
```powershell
cd BE
npm install
npm run dev
```
*(Tùy chọn tạo lại dữ liệu mẫu nếu database trống: `npm run seed`)*

### Bước 3: Khởi chạy Frontend
Mở terminal thứ 2:
```powershell
cd FE
npm install
npm run dev
```
Truy cập ứng dụng tại: **http://localhost:5173**

## 5. Hướng dẫn triển khai (GitHub + MongoDB Atlas + Render + Vercel)

### Bước 1: Tạo Database trên MongoDB Atlas
1. Tạo cluster trên [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Trong **Database Access**, tạo database user có quyền `readWrite` trên database `2612`.
3. Trong **Network Access**, thêm IP máy của bạn để chạy local. Khi có Web Service Render, mở **Connect → Outbound** của service và thêm các dải IP đó vào Atlas để BE kết nối được ([hướng dẫn Render](https://render.com/docs/outbound-ip-addresses)).
4. Chọn **Connect → Drivers → Node.js**, lấy chuỗi kết nối và thêm tên database `2612`, ví dụ:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/2612?retryWrites=true&w=majority`
5. Thay các placeholder bằng thông tin thật; URL-encode ký tự đặc biệt trong user/password. Lưu URI vào `BE/.env` khi chạy local và biến `MONGODB_URI` trên Render khi deploy. Chỉ BE kết nối Atlas; FE gọi API của BE ([hướng dẫn kết nối Atlas](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)).

### Bước 2: Đẩy mã nguồn lên GitHub
Chạy lệnh tại thư mục chứa `render.yaml`, `BE/` và `FE/` để chúng nằm ngay gốc repository. Nếu repository chứa thêm thư mục cha `2612/`, đổi Render Blueprint Path thành `2612/render.yaml`, Root Directory của BE thành `2612/BE` và Root Directory Vercel thành `2612/FE`.

```powershell
git init
git add .
git commit -m "Implement Todo App BE and FE"
git branch -M main
git remote add origin <URL_REPO_GITHUB>
git push -u origin main
```

### Bước 3: Triển khai Backend lên Render
1. Vào [Render](https://render.com) -> **New** -> **Blueprint** -> kết nối repository GitHub, dùng file `render.yaml` ở gốc repo. Blueprint cấu hình Node.js 24, thư mục `BE`, build `npm ci --omit=dev`, start `npm start` và health check `/api/health` ([tài liệu Blueprint](https://render.com/docs/blueprint-spec)).
2. Chọn gói dịch vụ phù hợp trong Render trước khi tạo service.
3. Điền **Environment Variables** được yêu cầu bởi `sync: false`:
   - `MONGODB_URI`: chuỗi kết nối MongoDB Atlas ở Bước 1
   - `CLIENT_URL`: origin Frontend sau khi deploy Vercel (ví dụ `https://ten-du-an.vercel.app`, không có dấu `/` cuối hay đường dẫn; có thể nhập nhiều origin cách nhau bằng dấu phẩy). Nếu chưa có domain Vercel, tạm dùng `http://localhost:5173`, rồi cập nhật ở Bước 4.
4. Thêm dải IP outbound của Render vào Atlas như Bước 1, deploy và kiểm tra `https://<backend-cua-ban>.onrender.com/api/health` trả `status: "ok"`. BE chỉ mở cổng sau khi kết nối MongoDB thành công và tự dùng `PORT` do Render cấp.

Nếu tạo **Web Service** thủ công, Render không tự áp dụng Blueprint: điền Root Directory `BE`, Build Command `npm ci --omit=dev`, Start Command `npm start`, Health Check Path `/api/health` và các biến `NODE_VERSION=24.x`, `NODE_ENV=production`, `MONGODB_URI`, `CLIENT_URL`.

### Bước 4: Triển khai Frontend lên Vercel
1. Vào [Vercel](https://vercel.com) -> **Add New Project** -> chọn repository GitHub.
2. Cấu hình:
   - **Root Directory**: `FE`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - `FE/vercel.json` đã khai báo Vite, cài đặt bằng `npm ci`, build và rewrite SPA về `index.html` ([tài liệu Vercel](https://vercel.com/docs/project-configuration/vercel-json)).
3. Thêm **Environment Variable**:
   - `VITE_API_URL`: `https://<backend-cua-ban>.onrender.com/api`
4. Deploy và quay lại Render cập nhật `CLIENT_URL` trùng khớp origin Vercel vừa tạo, rồi redeploy BE để áp dụng.
5. Khi đổi `VITE_API_URL`, redeploy FE vì Vite nhúng giá trị vào bundle lúc build. Không đặt URI Atlas hoặc mật khẩu DB vào bất kỳ biến `VITE_*` nào.
6. Mở FE, thử thêm một công việc rồi tải lại trang để kiểm tra dữ liệu được lưu trên Atlas. Không cần chạy seed để ứng dụng hoạt động.
