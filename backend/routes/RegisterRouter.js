const express = require('express');
const argon2 = require('argon2');
const User = require('../db/userModel');
const router = express.Router();

router.post('/', async (req, res) => {
  for (const field of ['login_name', 'password', 'first_name', 'last_name']) {
    if (typeof req.body?.[field] !== 'string' || !req.body[field].trim()) {
      return res.status(400).json({ message: `Trường ${field} không được để trống.` });
    }
  }
  for (const field of ['location', 'description', 'occupation']) {
    if (req.body[field] !== undefined && typeof req.body[field] !== 'string') {
      return res.status(400).json({ message: `Trường ${field} phải là chuỗi.` });
    }
  }
  const { password, location = '', description = '', occupation = '' } = req.body;
  const login_name = req.body.login_name.trim();
  if (await User.exists({ login_name })) {
    return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại.' });
  }

  try {
    const user = await User.create({
      login_name,
      password: await argon2.hash(password),
      first_name: req.body.first_name.trim(),
      last_name: req.body.last_name.trim(),
      location, description, occupation
    });
    res.status(201).json({ _id: user._id, login_name: user.login_name });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại.' });
    }
    throw error;
  }
});

module.exports = router;
