require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Server] Backend đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Không thể khởi động máy chủ:', error.message);
    process.exit(1);
  }
};

startServer();
