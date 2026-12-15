const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const Photo = require('../db/photoModel');

const router = express.Router();
const imagesDirectory = path.join(__dirname, '../images');
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024, files: 1 } });

async function withCommentAuthors(query) {
  const photos = await query.populate('comments.user_id', '_id first_name last_name').lean();
  return photos.map((photo) => ({
    ...photo,
    comments: photo.comments.map(({ user_id, ...comment }) => ({ ...comment, user: user_id }))
  }));
}

router.get('/photosOfUser/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'ID người dùng không hợp lệ.' });
  }
  res.json(await withCommentAuthors(Photo.find({ user_id: req.params.id })));
});

router.post('/commentsOfPhoto/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'ID ảnh không hợp lệ.' });
  }
  const text = req.body?.comment;
  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ message: 'Bình luận không được để trống.' });
  }
  const photo = await Photo.findByIdAndUpdate(req.params.id, {
    $push: { comments: { comment: text.trim(), user_id: req.session.userId, date_time: new Date() } }
  }, { returnDocument: 'after' });
  if (!photo) return res.status(404).json({ message: 'Không tìm thấy ảnh.' });
  const photos = await withCommentAuthors(Photo.find({ _id: photo._id }));
  res.status(201).json(photos[0]);
});

function imageExtension(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return '.png';
  if (buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return '.jpg';
  if (['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) return '.gif';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return '.webp';
  return null;
}

router.post('/photos/new', upload.any(), async (req, res) => {
  const file = req.files?.[0];
  if (!file) return res.status(400).json({ message: 'Bạn cần chọn một file ảnh.' });
  const extension = imageExtension(file.buffer);
  if (!extension) return res.status(400).json({ message: 'Chọn ảnh JPG, PNG, GIF hoặc WebP.' });

  const file_name = randomUUID() + extension;
  const filePath = path.join(imagesDirectory, file_name);
  await fs.mkdir(imagesDirectory, { recursive: true });
  await fs.writeFile(filePath, file.buffer, { flag: 'wx' });
  try {
    const photo = await Photo.create({ file_name, user_id: req.session.userId, comments: [] });
    res.status(201).json(photo);
  } catch (error) {
    await fs.unlink(filePath);
    throw error;
  }
});

module.exports = router;
