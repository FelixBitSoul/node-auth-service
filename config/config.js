require("dotenv").config(); // 🔴 这一句是全盘加载的钥匙

module.exports = {
  // 服务器配置
  port: process.env.PORT || 3003,

  // 数据库配置
  mongoUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/secure_blog_db",

  // JWT 安全配置
  jwtSecret: process.env.JWT_SECRET || "your_super_secret_key_2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h",

  // Bcrypt 安全配置
  saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10,

  // 环境标识
  nodeEnv: process.env.NODE_ENV || "development",

  // 日志级别
  logLevel: process.env.LOG_LEVEL || "info",
};
