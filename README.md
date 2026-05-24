# Node Auth Service

## 项目简介

这是一个基于 Node.js、Express 和 MongoDB 的认证与权限管理服务，支持：

- 用户注册与登录
- JWT 令牌认证
- RBAC 角色权限校验
- 文章创建、查询、删除接口
- 简单健康检查接口

该项目适合作为认证服务、权限控制演示或安全后端基础模板。

## 目录结构

- `server.js` - 应用入口
- `config/` - 程序配置与数据库连接
- `controllers/` - 请求处理逻辑
- `middlewares/` - JWT 认证与 RBAC 权限校验
- `models/` - Mongoose 数据模型
- `routes/` - 路由定义
- `services/` - 业务逻辑实现
- `public/` - 静态资源目录
- `demo/` - 示例演示脚本

## 依赖

- Node.js
- MongoDB
- Express
- Mongoose
- bcrypt
- jsonwebtoken
- dotenv
- socket.io

## 安装与运行

```bash
cd /home/felix/workspace/node-projects/node-auth-service
npm install
```

开发模式启动：

```bash
npm run dev
```

生产模式启动：

```bash
npm start
```

## 环境变量

项目使用 `dotenv` 加载环境变量。推荐在项目根目录创建 `.env` 文件，示例配置如下：

```env
PORT=3003
MONGODB_URI=mongodb://127.0.0.1:27017/secure_blog_db
JWT_SECRET=your_super_secret_key_2026
JWT_EXPIRES_IN=2h
BCRYPT_SALT_ROUNDS=10
NODE_ENV=development
LOG_LEVEL=info
```

> 如果未设置环境变量，程序会使用默认值。

## API 说明

### 健康检查

- `GET /health`

返回服务状态。

### 用户认证

- `POST /api/auth/register`
  - 请求体：`{ "username": "xxx", "password": "xxx" }`
  - 返回：注册成功结果

- `POST /api/auth/login`
  - 请求体：`{ "username": "xxx", "password": "xxx" }`
  - 返回：JWT Token

### 文章接口

- `GET /api/posts`
  - 获取所有文章

- `GET /api/posts/:id`
  - 获取单条文章详情

- `POST /api/posts`
  - 需要认证与 `create_post` 权限
  - 请求头：`Authorization: Bearer <token>`
  - 请求体：`{ "title": "xxx", "content": "xxx" }`

- `DELETE /api/posts/:id`
  - 需要认证与 `delete_post` 权限
  - 请求头：`Authorization: Bearer <token>`

## 权限设计说明

当前项目使用 RBAC 权限模型：

- `User` 关联 `Role`
- `Role` 关联 `Permission`
- `checkPermission` 中间件会根据用户角色展开权限列表并校验请求权限

因此需要在 MongoDB 中预先创建角色与权限，并将角色添加到用户文档中。

## 数据模型

- `User`：`username`, `password`, `roles`
- `Role`：`name`, `permissions`
- `Permission`：`name`, `description`
- `Post`：`title`, `content`, `author`, `createdAt`

## 注意事项

- 当前项目没有内置用户角色初始化脚本，建议先在 MongoDB 中手动插入 `Role` 与 `Permission` 数据。
- 文章删除仅允许文章作者执行。
- JWT 过期后需重新登录获取新的令牌。

## 免责声明

本项目为学习示例，适合用于理解认证、授权与基础 API 设计。如果用于生产环境，请额外补充安全验证、输入校验、日志、异常管理与完整测试。
