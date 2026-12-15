const mongoose = require('mongoose');
const argon2 = require('argon2');
const dbConnect = require('./dbConnect');
const User = require('./userModel');
const Photo = require('./photoModel');
const models = require('../modelData/models');

async function dbLoad() {
  try {
    await dbConnect();
    await User.init();
    const users = models.userListModel();
    const passwordHash = await argon2.hash('PhotoLab123!');

    for (const sample of users) {
      await User.updateOne({ _id: sample._id }, {
        $setOnInsert: {
          first_name: sample.first_name,
          last_name: sample.last_name,
          location: sample.location,
          description: sample.description,
          occupation: sample.occupation,
          login_name: sample.first_name.toLowerCase(),
          password: passwordHash
        }
      }, { upsert: true });
    }

    for (const user of users) {
      for (const sample of models.photoOfUserModel(user._id)) {
        const comments = (sample.comments || []).map((comment) => ({
          _id: comment._id,
          comment: comment.comment,
          date_time: new Date(comment.date_time),
          user_id: comment.user._id
        }));
        await Photo.updateOne({ _id: sample._id }, {
          $setOnInsert: {
            file_name: sample.file_name,
            date_time: new Date(sample.date_time),
            user_id: sample.user_id,
            comments
          }
        }, { upsert: true });
      }
    }
    console.log('Đã nạp dữ liệu gốc. Login mẫu: ian / PhotoLab123!');
    console.log('Database:', mongoose.connection.db.databaseName);
    console.log('Users:', await User.countDocuments(), 'Photos:', await Photo.countDocuments());
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  dbLoad().catch((error) => {
    console.error('Không thể nạp dữ liệu:', error.name, error.code || '');
    process.exitCode = 1;
  });
}

module.exports = dbLoad;
