const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
// 1. 用 Express 的 app 实例创建一个原生的 HTTP 服务器
const server = http.createServer(app);
// 2. 把这个 HTTP 服务器交给 Socket.io，升级为支持 WebSocket 的服务器
const io = new Server(server);

const PORT = 3002;

// 3. 配置静态文件目录：让前端网页能在浏览器里显示出来
app.use(express.static(path.join(__dirname, "public")));

// 4. 监听客户端的连接事件
io.on("connection", (socket) => {
  console.log("👤 一个新用户连接进来了！用户ID:", socket.id);

  // 5. 监听当前用户发来的 'chat message' 消息
  socket.on("chat message", (msg) => {
    console.log(`💬 收到消息 [${socket.id}]: ${msg}`);

    // 6. 广播：把这条消息转发给【所有人】（包括发送者自己）
    io.emit("chat message", {
      userId: socket.id.substring(0, 5), // 截取前5位当作临时用户名
      text: msg,
    });
  });

  // 监听断开连接
  socket.on("disconnect", () => {
    console.log("🏃‍♂️ 有用户离开了聊天室。", socket.id);
  });
});

// ⚠️ 注意：这里启动服务器必须用 server.listen，而不是 app.listen
server.listen(PORT, () => {
  console.log(`💬 实时聊天室服务器已启动！请访问: http://localhost:${PORT}`);
});
