const express = require('express');
const argon2 = require('argon2');
const User = require('../db/userModel');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  const { login_name, password } = req.body ?? {};
  if (typeof login_name !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Nhập tên đăng nhập và mật khẩu.' });
  }
  const user = await User.findOne({ login_name: login_name.trim() })
    .select('+password +matkhau');
  const savedPassword = user?.password || user?.matkhau;
  if (!savedPassword) {
    return res.status(400).json({ message: 'Sai tên đăng nhập hoặc mật khẩu.' });
  }

  // Chuyển mật khẩu thường của tài khoản cũ sang mã băm sau lần đăng nhập đúng.
  const hashed = savedPassword.startsWith('$argon2');
  const matches = hashed
    ? await argon2.verify(savedPassword, password)
    : savedPassword === password;
  if (!matches) {
    return res.status(400).json({ message: 'Sai tên đăng nhập hoặc mật khẩu.' });
  }
  if (!hashed) {
    user.password = await argon2.hash(password);
    user.matkhau = undefined;
    await user.save();
  }

  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.userId = String(user._id);
    req.session.save((error) => {
      if (error) return next(error);
      res.json({ _id: user._id, first_name: user.first_name, login_name: user.login_name });
    });
  });
});

router.post('/logout', (req, res, next) => {
  if (!req.session.userId) return res.status(400).json({ message: 'Bạn chưa đăng nhập.' });
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('photo.sid', { path: '/' });
    res.json({ message: 'Đã đăng xuất.' });
  });
});

module.exports = router;
