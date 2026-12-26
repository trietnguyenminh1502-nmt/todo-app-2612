require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { Task } = require('./models/Task');

const now = Date.now();
const DAY = 24 * 60 * 60 * 1000;

const sampleTasks = [
  {
    title: 'Thiết kế RESTful API cho module Quản lý công việc',
    description:
      'Xây dựng các endpoint CRUD, lọc theo trạng thái/ưu tiên/quá hạn và thống kê số liệu trên Express + MongoDB.',
    deadline: new Date(now + 2 * DAY),
    priority: 'High',
    isCompleted: false,
  },
  {
    title: 'Hoàn thiện giao diện Dashboard & Kanban Board',
    description:
      'Hiển thị danh sách công việc theo chế độ Board và Danh sách, tích hợp bộ lọc nhanh và khu vực thống kê.',
    deadline: new Date(now + 4 * DAY),
    priority: 'Medium',
    isCompleted: false,
  },
  {
    title: 'Kiểm thử luồng xác nhận xóa và đánh dấu hoàn thành',
    description:
      'Đảm bảo cập nhật trạng thái đồng bộ với MongoDB và xử lý lỗi khi mạng chậm hoặc ID không hợp lệ.',
    deadline: new Date(now + 6 * DAY),
    priority: 'Low',
    isCompleted: false,
  },
  {
    title: 'Cấu hình biến môi trường và kết nối MongoDB Atlas',
    description:
      'Tạo cluster, whitelist IP và cập nhật MONGODB_URI cho môi trường triển khai Render.',
    deadline: new Date(now - 2 * DAY),
    priority: 'High',
    isCompleted: false,
  },
  {
    title: 'Viết tài liệu hướng dẫn triển khai Render & Vercel',
    description:
      'Tổng hợp các bước đẩy code lên GitHub, cấu hình Root Directory và biến môi trường trên Render & Vercel.',
    deadline: new Date(now - 1 * DAY),
    priority: 'Medium',
    isCompleted: false,
  },
  {
    title: 'Khởi tạo cấu trúc dự án Backend & Frontend',
    description:
      'Thiết lập Node.js + Express cho thư mục BE và ReactJS (Vite) cho thư mục FE.',
    deadline: new Date(now - 3 * DAY),
    priority: 'High',
    isCompleted: true,
  },
  {
    title: 'Phân tích yêu cầu bài tập và lược đồ dữ liệu Task',
    description:
      'Xác định đầy đủ các thuộc tính title, description, createdAt, deadline, priority và isCompleted.',
    deadline: new Date(now - 4 * DAY),
    priority: 'Low',
    isCompleted: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    const existingCount = await Task.countDocuments();
    if (existingCount > 0) {
      console.log(
        `[Seed] Database hiện đã có ${existingCount} công việc. Bỏ qua seed để tránh trùng lặp.`
      );
    } else {
      await Task.insertMany(sampleTasks);
      console.log(`[Seed] Đã thêm thành công ${sampleTasks.length} công việc mẫu vào database.`);
    }
  } catch (error) {
    console.error('[Seed] Lỗi khi seed dữ liệu:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
