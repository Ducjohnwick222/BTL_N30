## 1. Yêu cầu môi trường

- Node.js 22.x trở lên
- MongoDB 9.x trở lên
- Git

## 2. Tải mã nguồn

```bash
git clone <GITHUB_REPOSITORY_URL>
cd ACADEMIC_PORTAL
```

## 3. Cài đặt thư viện

Mở terminal tại từng thư mục và chạy:

```bash
cd academic-api
npm install
```

```bash
cd finance-api
npm install
```

```bash
cd portal-backend
npm install
```

```bash
cd frontend
npm install
```

## 4. Cấu hình môi trường

Kiểm tra các file `.env` trong từng thư mục API và Backend.

Đảm bảo các thông số kết nối MongoDB và địa chỉ API giữa các hệ thống được cấu hình chính xác.

Ví dụ Portal Backend:

```env
PORT=3000
ACADEMIC_API_URL=http://localhost:3001
FINANCE_API_URL=http://localhost:3002
```

## 5. Khởi tạo dữ liệu mẫu

Dữ liệu sinh viên và học phí được định nghĩa trong mã nguồn thông qua hai file seed:

- `academic-api/src/seeds/seed100Students.js`
- `finance-api/src/seeds/seed100Finance.js`

Chạy hai lệnh sau **một lần duy nhất** để tạo dữ liệu trong MongoDB:

```bash
cd academic-api
node src/seeds/seed100Students.js
```

```bash
cd finance-api
node src/seeds/seed100Finance.js
```

Sau khi khởi tạo thành công, hệ thống có dữ liệu mẫu gồm 100 sinh viên và thông tin học phí tương ứng.

Không cần chạy lại seed mỗi lần khởi động project.

## 6. Khởi động hệ thống

Mở 4 terminal riêng biệt.

**Terminal 1 – Academic API**

```bash
cd academic-api
npm run dev
```

**Terminal 2 – Finance API**

```bash
cd finance-api
npm run dev
```

**Terminal 3 – Portal Backend**

```bash
cd portal-backend
npm run dev
```

**Terminal 4 – Frontend**

```bash
cd frontend
npm run dev
```

Truy cập giao diện theo địa chỉ Vite hiển thị trên terminal, thông thường là:

`http://localhost:5173`

## 7. Kiểm thử API

Sử dụng Postman để kiểm tra các trường hợp:

- Tra cứu sinh viên tồn tại.
- Tra cứu mã sinh viên không tồn tại.
- Nhập mã sinh viên không đúng định dạng.
- Kiểm tra xử lý khi Finance API không hoạt động.

Endpoint tích hợp:

http
GET http://localhost:3000/api/portal/students/B24DCC001
