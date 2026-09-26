# Web Fullstack - Kiểm tra giữa kỳ

API cho hệ thống đăng bài chia sẻ, xây dựng bằng **Node.js + Express + MongoDB (Mongoose)**.

## 1. Cài đặt

```bash
npm install
cp .env.example .env   # rồi chỉnh MONGO_URI nếu cần
npm run dev            # hoặc: npm start
```

Yêu cầu: Node.js >= 18, MongoDB đang chạy (local hoặc Atlas).

## 2. Cấu trúc thư mục

```
src/
  config/db.js            # kết nối MongoDB
  models/User.js           # schema user
  models/Post.js           # schema post
  utils/apiKey.js          # sinh/giải mã apiKey
  middleware/auth.js        # xác thực apiKey (query string)
  middleware/errorHandler.js
  controllers/userController.js   # register, login
  controllers/postController.js   # createPost, updatePost
  routes/userRoutes.js
  routes/postRoutes.js
  app.js
  server.js
```

## 3. API

### 3.1. Đăng ký — `POST /users/register`

Body:
```json
{ "userName": "Nguyen A", "email": "a@gmail.com", "password": "123456" }
```
- Thiếu `userName`/`email`/`password` → `400`
- `email` đã tồn tại → `409`
- Thành công → `201`, trả về thông tin user (không kèm password)

### 3.2. Đăng nhập — `POST /users/login`

Body:
```json
{ "email": "a@gmail.com", "password": "123456" }
```
- Sai email/password → `401`
- Thành công → `200`, trả về `apiKey`:
```json
{
  "success": true,
  "data": {
    "userId": "...",
    "email": "a@gmail.com",
    "apiKey": "mern-$<userId>$-$<email>$-$<randomstring>$"
  }
}
```
Mỗi lần đăng nhập, `apiKey` cũ bị vô hiệu hoá (user chỉ giữ 1 `apiKey` hợp lệ tại một thời điểm, được lưu trong DB để đối chiếu).

### 3.3. Tạo bài post — `POST /posts?apiKey=...`

Body:
```json
{ "userId": "<userId>", "content": "Nội dung bài viết" }
```
- Không có `apiKey` hoặc `apiKey` không xác thực được → `401`
- Thiếu `userId`/`content` → `400`
- `userId` trong body khác với người dùng ứng với `apiKey` → `403`
- Thành công → `201`, trả về post vừa tạo (`createdAt`, `updatedAt` tự set = thời điểm tạo)

### 3.4. Cập nhật bài post — `PUT /posts/:id?apiKey=...`

Body:
```json
{ "content": "Nội dung cập nhật" }
```
- Không có `apiKey` hoặc `apiKey` không xác thực được → `401`
- Bài post không tồn tại → `404`
- Người dùng không phải chủ bài post → `403`
- Thành công → `200`, trả về post đã cập nhật (`updatedAt` được set lại)

## 4. Test nhanh bằng curl

```bash
# Đăng ký
curl -X POST http://localhost:3000/users/register \
  -H "Content-Type: application/json" \
  -d '{"userName":"Nguyen A","email":"a@gmail.com","password":"123456"}'

# Đăng nhập -> lấy apiKey
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"a@gmail.com","password":"123456"}'

# Tạo post (thay <userId> và <apiKey>)
curl -X POST "http://localhost:3000/posts?apiKey=<apiKey>" \
  -H "Content-Type: application/json" \
  -d '{"userId":"<userId>","content":"Bai post dau tien"}'

# Cập nhật post (thay <postId> và <apiKey>)
curl -X PUT "http://localhost:3000/posts/<postId>?apiKey=<apiKey>" \
  -H "Content-Type: application/json" \
  -d '{"content":"Noi dung da chinh sua"}'
```

## 5. Ghi chú thiết kế

- Password được mã hoá bằng `bcryptjs` trước khi lưu.
- `apiKey` có định dạng `mern-$userId$-$email$-$randomstring$`; `randomstring` được sinh ngẫu nhiên (`crypto.randomBytes`) mỗi lần đăng nhập và lưu lại trong document `user` để làm căn cứ xác thực — apiKey cũ tự động hết hiệu lực khi đăng nhập lại.
- Middleware `authApiKey` đọc `apiKey` từ query string, kiểm tra định dạng, tồn tại user, và so khớp với apiKey đang lưu trong DB.
