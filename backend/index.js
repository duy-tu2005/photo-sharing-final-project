const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const multer = require('multer');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const dbConnect = require('./db/dbConnect');
const User = require('./db/userModel');
const AuthRouter = require('./routes/AuthRouter');
const RegisterRouter = require('./routes/RegisterRouter');
const UserRouter = require('./routes/UserRouter');
const PhotoRouter = require('./routes/PhotoRouter');
const requireAuth = require('./middleware/authMiddleware');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(session({
  name: 'photo.sid',
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 }
}));

function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Chưa kết nối được MongoDB. Kiểm tra mạng và IP Access List trên Atlas, rồi khởi động lại server.' });
  }
  next();
}

// Đăng nhập, đăng xuất và đăng ký có thể gọi khi chưa đăng nhập.
app.use('/admin/login', requireDatabase);
app.post('/user', requireDatabase);
app.use('/admin', AuthRouter);
app.use('/user', RegisterRouter);

// API dữ liệu và ảnh yêu cầu session. Các trang React vẫn mở được để hiện LoginRegister.
app.use('/user', requireAuth, requireDatabase, UserRouter);
app.use(['/admin', '/photosOfUser', '/commentsOfPhoto', '/photos/new', '/images'], requireAuth);
app.use(['/admin/session', '/photosOfUser', '/commentsOfPhoto', '/photos/new'], requireDatabase);

app.get('/admin/session', async (req, res) => {
  const user = await User.findById(req.session.userId)
    .select('_id first_name last_name login_name');
  if (!user) {
    return req.session.destroy(() => res.status(401).json({ message: 'Hãy đăng nhập lại.' }));
  }
  res.json(user);
});

app.use(PhotoRouter);
app.use('/images', express.static(path.join(__dirname, 'images'), { dotfiles: 'deny' }));
app.use(['/admin', '/user', '/photosOfUser', '/commentsOfPhoto', '/photos/new', '/images'], (req, res) => {
  res.status(404).json({ message: 'Không tìm thấy tài nguyên.' });
});

// React đã build và API cùng chạy trên cổng 8081.
const frontend = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontend));
app.get('/{*path}', (req, res) => res.sendFile(path.join(frontend, 'index.html')));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: 'Chọn một ảnh có dung lượng tối đa 10 MB.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Nội dung JSON không hợp lệ.' });
  }
  console.error(error.name, error.code || '');
  res.status(500).json({ message: 'Máy chủ gặp lỗi. Vui lòng thử lại.' });
});

async function start() {
  try {
    await dbConnect();
    await User.init();
    console.log('Đã kết nối MongoDB.');
  } catch (error) {
    console.error('MongoDB chưa sẵn sàng:', error.name, error.code || '');
  }
  const port = Number(process.env.PORT || 8081);
  return app.listen(port, '127.0.0.1', () => console.log(`Photo Sharing Final: http://localhost:${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Không thể khởi động:', error.name, error.code || '');
    process.exitCode = 1;
  });
}

module.exports = { app, start };
