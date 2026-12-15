const mongoose = require("mongoose");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });

async function dbConnect() {
  if (!process.env.DB_URL) throw new Error("Thiếu DB_URL trong file .env.");
  await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 8000 });
}

module.exports = dbConnect;
