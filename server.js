const express = require("express");
const connectDB = require("./config/db");
const config = require("./config/config");
const authRoutes = require("./routes/auth.route");

const app = express();
const PORT = config.port;

// ==================== 中间件配置 ====================
app.use(express.json());

// ==================== 数据库连接 ====================
connectDB();

// ==================== 路由挂载 ====================
// 所有 /api 开头的请求都转发给 authRoutes 处理
app.use("/api", authRoutes);

// ==================== 健康检查 ====================
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// ==================== 错误处理 ====================
app.use((err, req, res, next) => {
  console.error("❌ 服务器错误：", err);
  res.status(500).json({ code: 500, error: "内部服务器错误" });
});

// ==================== 启动服务 ====================
app.listen(PORT, () => {
  console.log(`🚀 正规军架构后端集群已就位，守护进程安全运行于端口 ${PORT}`);
  console.log(`🔐 环境：${config.nodeEnv}`);
  console.log(`📚 API 文档：`);
  console.log(`   POST   /api/auth/register  - 用户注册`);
  console.log(`   POST   /api/auth/login     - 用户登录`);
  console.log(`   POST   /api/posts          - 创建文章（需要认证+权限）`);
  console.log(`   GET    /api/posts          - 获取所有文章`);
  console.log(`   GET    /api/posts/:id      - 获取单个文章`);
  console.log(`   DELETE /api/posts/:id      - 删除文章（需要认证+权限）`);
});
