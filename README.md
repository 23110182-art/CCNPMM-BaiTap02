# Telegram Clone Backend API

Hệ thống backend cho ứng dụng Telegram Clone sử dụng Node.js, Express.js, MySQL, và Redis.

---

## 📋 Yêu cầu hệ thống

- **Node.js**: >= 18
- **Docker**: Cài đặt Docker Desktop
- **npm**: Đi kèm với Node.js

---

## 🚀 Hướng dẫn chạy dự án

### Bước 1: Clone/Download dự án

```bash
cd f:\HK2_25_26\CCNPMM\BaiTap02
```

### Bước 2: Cài đặt dependencies

```bash
npm install
```

### Bước 3: Cấu hình environment variables

Tạo file `.env` từ template `.env.example`:


```bash
cp .env.example .env
```

**Nội dung file `.env` cần bổ sung:**

```env
# Server
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
DB_HOST=mysql-dev
DB_PORT=3306
DB_USER=root
DB_PASS=yourpassword
DB_NAME=telegram_clone

# Redis
REDIS_URL=redis://:@redis-dev:6379

# JWT
ACCESS_TOKEN_SECRET=your_access_token_secret_key_here_123456
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here_789012
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d

# Email
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password_here
```

**Lưu ý bổ sung:**

- `ACCESS_TOKEN_SECRET` & `REFRESH_TOKEN_SECRET`: Tạo chuỗi random dài (tối thiểu 32 ký tự)
- `MAIL_USER` & `MAIL_PASS`: Để gửi OTP qua email (dùng Gmail App Password hoặc SMTP khác)

### Bước 4: Khởi động Docker containers

Mở terminal và chạy:

```bash
docker-compose up -d
```

Kiểm tra containers đã chạy:

```bash
docker-compose ps
```

**Output mong đợi:**

```
NAME           STATUS
mysql-dev      Up (healthy)
redis-dev      Up (healthy)
```

### Bước 5: Tạo database schema

Khi MySQL container chạy, chạy migration:

```bash
# Kết nối tới MySQL và chạy SQL
docker exec mysql-dev mysql -uroot -pyourpassword < migration/001_create_users.sql
```

**Hoặc dùng MySQL client (nếu cài sẵn):**

```bash
mysql -h 127.0.0.1 -u root -p -e "source migration/001_create_users.sql"
# Nhập password: yourpassword
```

### Bước 6: Khởi chạy server

```bash
npm start
```

**Output mong đợi:**

```
Server running on port 3000
Redis connected
```

---

## 🧪 Kiểm tra dự án

### 1. Kiểm tra server chạy

```bash
curl http://localhost:3000/api/auth/register
```

Sẽ trả về 404 (vì không POST) nhưng server đang hoạt động ✅

### 2. Kiểm tra containers

```bash
# MySQL
docker exec mysql-dev mysql -uroot -pyourpassword -e "SELECT 1;"

# Redis
docker exec redis-dev redis-cli ping
```

### 3. Kiểm tra database

```bash
docker exec mysql-dev mysql -uroot -pyourpassword telegram_clone -e "SHOW TABLES;"
```

Kết quả sẽ hiển thị bảng `users` ✅

---

## 📌 API Endpoints (Demo)

### Authentication

- `POST /api/auth/register` — Đăng ký
- `POST /api/auth/verify-otp` — Xác minh OTP
- `POST /api/auth/login` — Đăng nhập
- `POST /api/auth/refresh` — Làm mới token
- `POST /api/auth/logout` — Đăng xuất
- `POST /api/auth/forgot-password` — Quên mật khẩu
- `POST /api/auth/reset-password` — Đặt lại mật khẩu

### User Profile

- `GET /api/user/profile` — Lấy profile (yêu cầu token)
- `PUT /api/user/profile` — Cập nhật profile (yêu cầu token)

### Admin

- `GET /api/admin/profile` — Lấy profile admin (yêu cầu token + role=admin)

---

## 🛑 Dừng dự án

```bash
# Dừng server Node
Ctrl + C

# Dừng containers Docker
docker-compose down

# Dừng containers nhưng giữ volumes
docker-compose down -v
```

---

## 📂 Cấu trúc thư mục

```
BaiTap02/
├── src/
│   ├── config/          # Cấu hình (DB, Redis, Email)
│   ├── models/          # Data access layer
│   ├── services/        # Business logic
│   ├── controllers/     # Request handlers
│   ├── routes/          # API routes
│   ├── middlewares/     # Express middlewares
│   ├── validators/      # Input validation rules
│   └── app.js           # Express app
├── migration/           # Database migrations
├── package.json
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🐛 Troubleshooting

### Lỗi: "Cannot connect to MySQL"

- Kiểm tra Docker containers: `docker-compose ps`
- Kiểm tra container logs: `docker logs mysql-dev`
- Đợi MySQL khởi động (có thể mất 10-20s)

### Lỗi: "EADDRINUSE :::3000"

- Port 3000 đã bị chiếm. Thay đổi `PORT` trong `.env`

### Lỗi: "Redis connection failed"

- Kiểm tra Redis container: `docker ps | grep redis`
- Xóa volume và restart: `docker-compose down -v && docker-compose up -d`

### Lỗi: "Email not sent"

- Kiểm tra `MAIL_USER` và `MAIL_PASS` trong `.env`
- Dùng Gmail App Password thay vì password thường

---

## 📖 Tài liệu tham khảo

- Express.js: https://expressjs.com/
- MySQL: https://dev.mysql.com/
- Redis: https://redis.io/
- JWT: https://jwt.io/

---

## ✅ Checklist trước khi chạy

- [ ] Node.js >= 18 cài sẵn
- [ ] Docker Desktop chạy
- [ ] `.env` file được tạo với thông tin đầy đủ
- [ ] Chạy `npm install`
- [ ] Chạy `docker-compose up -d`
- [ ] Migration database chạy thành công
- [ ] Server khởi động: `npm start`
- [ ] Kiểm tra API: `curl http://localhost:3000/api/auth/register`

---

**Nếu gặp vấn đề, kiểm tra logs:**

```bash
# Logs Node server (terminal chạy npm start)
# Logs Docker
docker logs mysql-dev
docker logs redis-dev
```
