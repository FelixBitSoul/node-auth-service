// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "auth-service-prod", // 进程名称
      script: "./server.js", // 启动入口
      instances: "max", // 🔴 负载均衡模式：有多少核 CPU 就开多少个集群进程！
      exec_mode: "cluster", // 集群模式
      watch: false, // 生产环境关闭文件监听
      env_production: {
        // 注入生产环境专用的环境变量
        NODE_ENV: "production",
        PORT: 3003,
        MONGODB_URI: "mongodb://127.0.0.1:27017/secure_blog_db",
        JWT_SECRET:
          "f8a7e2b9c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9",
      },
    },
  ],
};
