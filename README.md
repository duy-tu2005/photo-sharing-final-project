# Photo Sharing — Final Project

Ứng dụng mở rộng Photo Sharing Lab 3 theo đề Final Project của học phần, gồm đăng nhập/đăng xuất,
đăng ký có mật khẩu, bình luận và upload ảnh.

## Chạy local

Yêu cầu Node.js 22.12 trở lên và MongoDB local hoặc MongoDB Atlas.
Sau khi clone repo, mở terminal trong thư mục dự án và cài các gói:

```powershell
npm.cmd run install:all
Copy-Item backend/.env.example backend/.env
```

Mở `backend/.env`, điền `DB_URL` và `SESSION_SECRET` của máy chạy bài.
Với Atlas, cho phép IP máy chạy trong Network Access. Sau đó chạy:

```powershell
npm.cmd run seed
npm.cmd start
```

Mở **http://localhost:8081**. React và API dùng chung cổng.
Cấu hình MongoDB nằm tại `backend/.env`, database riêng là `photo_sharing_final`.
`.env` được giữ tại máy local. Repo cung cấp `backend/.env.example` để cấu hình.
Nếu chưa kết nối được MongoDB, trang đăng nhập vẫn mở được và API báo lỗi kết nối.

## Dữ liệu mẫu

`backend/db/dbLoad.js` dùng dữ liệu và ảnh từ bộ mã gốc của thầy.
Script dùng `$setOnInsert`, chỉ thêm document có ID mẫu chưa tồn tại.
Chạy lại vẫn giữ mật khẩu, hồ sơ, ảnh và bình luận người dùng đã sửa.

Tài khoản mẫu có login_name là tên viết thường:
`ian`, `ellen`, `peregrin`, `rey`, `april`, `john`.
Mật khẩu khởi tạo chung là **PhotoLab123!**.
Mật khẩu trong MongoDB được băm bằng Argon2.

## Cấu trúc để học

```text
final/
├── backend/
│   ├── index.js                     # Session, router, static React và images
│   ├── db/                          # User, Photo, kết nối DB, nạp mẫu
│   ├── routes/AuthRouter.js         # POST /admin/login, /admin/logout
│   ├── routes/RegisterRouter.js     # POST /user
│   ├── routes/UserRouter.js         # GET /user/list, /user/:id
│   ├── routes/PhotoRouter.js        # Đọc ảnh, bình luận, upload
│   ├── middleware/authMiddleware.js # Chưa login thì trả 401
│   └── images/                      # Ảnh gốc và ảnh upload
└── frontend/
    └── src/
        ├── App.jsx                  # User hiện tại, khôi phục session, bảo vệ trang
        ├── lib/fetchModelData.js     # fetch và đọc JSON từ backend
        └── components/              # Giữ cách tổ chức component của mã mẫu
            ├── LoginRegister/
            ├── TopBar/
            ├── UserList/
            ├── UserDetail/
            └── UserPhotos/
```

Frontend dùng React, React Router và Material UI theo mã mẫu của thầy.
`App.css` và `index.css` lấy từ bộ mã gốc. Vite được dùng để build React.

## API theo đề

| Method | Đường dẫn | Nội dung |
| --- | --- | --- |
| POST | `/admin/login` | JSON `login_name`, `password`. Sai trả 400. Đúng trả `_id` và thông tin công khai, lưu session. |
| POST | `/admin/logout` | Xóa session. Chưa login trả 400. |
| GET | `/admin/session` | Khôi phục user khi tải lại trang. |
| POST | `/user` | Đăng ký `login_name`, `password`, `first_name`, `last_name`, `location`, `description`, `occupation`. Lỗi trả 400. |
| GET | `/user/list` | Danh sách user. |
| GET | `/user/:id` | Chi tiết một user. |
| GET | `/photosOfUser/:id` | Ảnh và các bình luận kèm tên người viết. |
| POST | `/commentsOfPhoto/:id` | JSON `comment`. Người viết lấy từ session, có thời gian tạo, rỗng trả 400. |
| POST | `/photos/new` | FormData chứa file ảnh. Thiếu file trả 400. |

Đăng nhập, đăng xuất và đăng ký có thể gọi khi chưa có session.
Các API dữ liệu, bình luận, upload và tài nguyên ảnh được bảo vệ bằng session.
Registration là ngoại lệ cần thiết để người chưa có tài khoản có thể đăng ký.
Response đăng nhập và thông tin user chỉ gồm các trường công khai.

## Kiểm tra bốn phần của đề

1. Chưa login, mở thẳng `/photos/ID` phải về `/login`. Toolbar hiện `Please Login`, sidebar bị ẩn.
2. Login đúng phải hiện chi tiết user, `Hi tên`, `Logout`, `Add Photo`. Login sai hiện thông báo trên form.
3. Tải lại trang giữ đăng nhập. Logout xong, các API dữ liệu trả 401.
4. Nhập bình luận trong từng thẻ ảnh. Gửi xong thấy ngay nội dung, người viết và thời gian.
5. Upload ảnh bằng toolbar. File lưu tại `backend/images` với tên UUID, ảnh hiện trong trang của người đăng.
6. Form đăng ký có đủ trường, nhập lại mật khẩu và nút `Register Me`. Thử tên trùng, thiếu trường, hai mật khẩu khác nhau.
7. Đăng ký thành công hiện thông báo và xóa các ô đăng ký. Thử login bằng tài khoản vừa tạo.

Upload nhận JPG, PNG, GIF, WebP và tối đa 10 MB mỗi ảnh.
Session lưu trong bộ nhớ để phù hợp bài thực hành. Khởi động lại backend sẽ cần login lại.
Tài khoản cũ lưu mật khẩu thường được chuyển sang mã băm sau lần đăng nhập đúng.

## Khi tự sửa code

- Sửa backend, dùng `npm.cmd run dev` tại `final` để tự khởi động lại.
- Sửa React, chạy `npm.cmd run build` rồi tải lại trang.
- `npm.cmd run check` kiểm tra cú pháp entry backend, lint frontend và build React.

## Tài liệu tham khảo

- Dữ liệu mẫu, ảnh và cấu trúc component dựa trên bộ mã Photo Sharing do giảng viên cung cấp.
- Backend được đối chiếu thêm với https://github.com/babiiigirl/Photo-Sharing-FinalProject/tree/master/backend.
- Đường dẫn API trong đề PDF được dùng làm chuẩn khi bản tham khảo sử dụng đường dẫn khác.
