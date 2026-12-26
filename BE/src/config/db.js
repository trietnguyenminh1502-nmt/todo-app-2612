const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('Thiếu biến môi trường MONGODB_URI trong file .env');
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(
      `[MongoDB] Kết nối thành công: ${conn.connection.host}/${conn.connection.name}`
    );
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Lỗi kết nối: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
