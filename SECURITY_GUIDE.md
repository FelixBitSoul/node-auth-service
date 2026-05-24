# 🔐 环境变量与安全部署完全指南

## 一、为什么要分离环境变量？

### 问题场景

```javascript
// ❌ 千万不要这样做！
const JWT_SECRET = "f8a7e2b9c3d4e5f6a7b8c9d0e1f2a3b4";
const MONGODB_URI = "mongodb://admin:password123@prod-db.com";

module.exports = { JWT_SECRET, MONGODB_URI };
```

这样做的后果：

1. 密钥被 Git 仓库记录，永久保存在 Git 历史中
2. GitHub 上开源后，黑客 Bot 自动扫描并盗取凭证
3. 数据库被洗劫、服务器被黑、用户隐私泄露

### 解决方案

```javascript
// ✅ 正确做法
const config = require("./config/config");
// config.jwtSecret 会从 .env 文件加载，.env 被 .gitignore 忽略
```

---

## 二、项目文件结构

```
node-learning/
├── config/
│   └── config.js              # 统一配置入口（导入 .env）
├── .env                       # 🔴 敏感信息文件（绝对不提交）
├── .env.example               # 公开模板（提交到 Git）
├── .gitignore                 # Git 忽略规则
├── server.js                  # 使用 config 而非硬编码
└── package.json
```

---

## 三、本地开发工作流

### 第 1 步：检查 .gitignore 是否包含 .env

```bash
# 查看 .gitignore 内容
cat .gitignore | grep "\.env"
```

确保输出包含 `.env`，说明该文件不会被提交。

### 第 2 步：复制 .env.example 为 .env（仅本地操作）

```bash
cp .env.example .env
```

### 第 3 步：编辑 .env 填入开发环境的真实值

```ini
# .env（本地开发）
PORT=3003
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/secure_blog_db
JWT_SECRET=your_development_secret_key_here
BCRYPT_SALT_ROUNDS=10
```

### 第 4 步：启动服务

```bash
npm run dev  # 使用 nodemon 热重载
# 或
npm start    # 直接启动
```

---

## 四、生产环境部署指南（Linux 云服务器）

### 场景：阿里云 ECS / AWS EC2 / DigitalOcean

#### 方案 A：直接在服务器上创建 .env

```bash
# SSH 连接到服务器
ssh ubuntu@your_server_ip

# 进入项目目录
cd /opt/my-auth-project

# 直接创建 .env（不复制 .env.example，手动编写）
cat > .env << 'EOF'
PORT=3003
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:password@cluster0.mongodb.net/secure_blog_db
JWT_SECRET=$(openssl rand -base64 32)  # 生成高熵密钥
BCRYPT_SALT_ROUNDS=12
LOG_LEVEL=warn
EOF
```

#### 方案 B：使用环境变量管理系统（推荐）

如果使用 PM2 进程管理器：

```bash
# 创建 ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'auth-api',
      script: './server.js',
      env: {
        NODE_ENV: 'production',
        PORT: 3003,
        MONGODB_URI: 'mongodb+srv://user:pass@cluster0.mongodb.net/db',
        JWT_SECRET: 'your_production_secret',
        BCRYPT_SALT_ROUNDS: 12,
      },
    },
  ],
};
EOF

# 启动
pm2 start ecosystem.config.js
pm2 save   # 保存进程列表，开机自启
```

#### 方案 C：使用 Docker（最佳实践）

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# ⚠️ 不复制 .env 到镜像里！
# Docker 启动时注入环境变量

EXPOSE 3003
CMD ["node", "server.js"]
```

```bash
# 使用 docker run 注入环境变量
docker run \
  -e NODE_ENV=production \
  -e PORT=3003 \
  -e MONGODB_URI=mongodb+srv://... \
  -e JWT_SECRET=$(openssl rand -base64 32) \
  -e BCRYPT_SALT_ROUNDS=12 \
  -p 3003:3003 \
  my-auth-app:latest
```

或使用 `.env.production`：

```bash
docker run --env-file .env.production -p 3003:3003 my-auth-app:latest
```

---

## 五、环境变量最佳实践

### 1️⃣ 密钥生成命令

```bash
# 生成高熵 JWT_SECRET（64 字符）
openssl rand -base64 32

# 生成另一种格式（URL-safe）
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2️⃣ 不同环境的配置优先级

```javascript
// config/config.js
module.exports = {
  // 优先级：环境变量 > .env 文件 > 默认值
  jwtSecret:
    process.env.JWT_SECRET ||
    require("dotenv").config().parsed?.JWT_SECRET ||
    "fallback_secret",
};
```

### 3️⃣ 敏感信息清单

| 变量名               | 示例值                        | 存放位置                            |
| -------------------- | ----------------------------- | ----------------------------------- |
| `JWT_SECRET`         | `abc123xyz...`                | .env（本地）/ 环境变量（服务器）    |
| `MONGODB_URI`        | `mongodb+srv://user:pass@...` | .env / 密钥管理系统                 |
| `BCRYPT_SALT_ROUNDS` | `12`                          | 可以写在代码里                      |
| `API_KEY`            | `sk_live_xxx`                 | 环境变量（从不写代码）              |
| `DATABASE_PASSWORD`  | `xyz789`                      | 密钥管理系统（AWS Secrets Manager） |

### 4️⃣ 检查清单

```bash
# ✅ 验证 .env 不被 Git 追踪
git status | grep ".env"
# 应该显示：nothing to commit（.env 没有出现）

# ✅ 查看实际加载的配置
node -e "console.log(require('./config/config'))"

# ✅ 验证 .gitignore 规则
git check-ignore .env
# 应该输出：.env（说明被忽略了）
```

---

## 六、故障排除

### 问题 1：.env 文件没被加载

```bash
# 确保 server.js 的第一行是
require('dotenv').config();

# 或在 config.js 最顶部
require('dotenv').config();
```

### 问题 2：环境变量值为 undefined

```javascript
// ❌ 错误
const secret = process.env.JWT_SECRET; // 可能是 undefined

// ✅ 正确
const secret = process.env.JWT_SECRET || "fallback_secret";

// 🔴 最佳实践：强制声明必需的环境变量
if (!process.env.JWT_SECRET) {
  console.error("❌ 错误：缺少 JWT_SECRET 环境变量！");
  process.exit(1);
}
```

### 问题 3：本地开发和生产环境配置冲突

```javascript
// config/config.js
const isDev = process.env.NODE_ENV === "development";

module.exports = {
  port: process.env.PORT || 3003,
  mongoUri: process.env.MONGODB_URI,
  jwtExpiresIn: isDev ? "24h" : "1h", // 开发环境 Token 有效期长
  saltRounds: isDev ? 10 : 14, // 生产环境安全强度高
};
```

---

## 七、团队协作规范

当新开发者加入项目：

```bash
# 1. clone 项目
git clone https://github.com/your/project.git
cd project

# 2. 看到 .env.example
cat .env.example

# 3. 按照 .env.example 创建自己的 .env
cp .env.example .env

# 4. 填入本地开发参数
# 编辑 .env...

# 5. 安装依赖并启动
npm install
npm run dev

# ✅ 完成！永远不会把 .env 提交出去
git status  # 看不到 .env
```

---

## 八、总结

| 文件               | 是否提交  | 用途                                 |
| ------------------ | --------- | ------------------------------------ |
| `.env`             | ❌ 不提交 | 本地开发的敏感配置                   |
| `.env.example`     | ✅ 提交   | 配置模板，告诉新开发者需要哪些变量   |
| `.gitignore`       | ✅ 提交   | 告诉 Git 哪些文件不要跟踪            |
| `config/config.js` | ✅ 提交   | 加载环境变量的代码                   |
| `server.js`        | ✅ 提交   | 业务代码，使用 config 而非硬编码密钥 |

---

## 九、一键检查脚本

```bash
#!/bin/bash
# check-secrets.sh - 验证没有硬编码的秘密

echo "🔍 检查代码中是否有硬编码的敏感信息..."
grep -r "JWT_SECRET\s*=" --include="*.js" . | grep -v "node_modules" | grep -v ".env" && echo "❌ 发现硬编码密钥！" || echo "✅ 未发现硬编码密钥"

echo "检查 .env 是否被 Git 追踪..."
git check-ignore .env > /dev/null 2>&1 && echo "✅ .env 已被 .gitignore 忽略" || echo "❌ .env 被 Git 追踪！"
```

运行检查：

```bash
chmod +x check-secrets.sh
./check-secrets.sh
```

---

🎉 **现在你的项目已经是"防核级"的安全等级了！**
