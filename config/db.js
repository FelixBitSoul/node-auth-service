const mongoose = require("mongoose");
const config = require("./config");

const connectDB = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("🔌 安全数据库连接成功！");
  } catch (err) {
    console.error("❌ 数据库连接失败：", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
