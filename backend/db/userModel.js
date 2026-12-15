const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    first_name: String,
    last_name: { type: String, default: '' },
    login_name: { type: String, unique: true, sparse: true },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    occupation: { type: String, default: '' },
    password: { type: String, select: false },
    // Trường mật khẩu của bài thực hành cũ.
    matkhau: { type: String, select: false }
});

const User = mongoose.model('User', userSchema);
module.exports = User;
