const express = require('express');
const mongoose = require('mongoose');
const User = require('../db/userModel');
const router = express.Router();
const publicFields = '_id first_name last_name login_name location description occupation';

router.get('/list', async (req, res) => {
  res.json(await User.find().select('_id first_name last_name'));
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'ID người dùng không hợp lệ.' });
  }
  const user = await User.findById(req.params.id).select(publicFields);
  if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
  res.json(user);
});

module.exports = router;
