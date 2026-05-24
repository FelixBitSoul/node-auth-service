const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config/config");
const User = require("../models/user.model");
const Post = require("../models/post.model");

// ==================== 认证服务 ====================

/**
 * 注册用户：接收用户名和密码，进行加盐哈希后存入数据库
 */
exports.registerUser = async (username, password) => {
  // 检查用户是否已存在
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    throw new Error("用户名已被占用");
  }

  // 密码加盐哈希（使用配置文件中的 BCRYPT_SALT_ROUNDS）
  const hashedPassword = await bcrypt.hash(password, config.saltRounds);

  // 创建新用户
  const newUser = new User({ username, password: hashedPassword });
  await newUser.save();

  return { id: newUser._id, username: newUser.username };
};

/**
 * 登录用户：验证凭证后签发 JWT Token
 */
exports.loginUser = async (username, password) => {
  // 查询用户
  const user = await User.findOne({ username });
  if (!user) {
    throw new Error("用户不存在");
  }

  // 验证密码
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("密码错误");
  }

  // 签发 Token（使用配置文件中的 JWT_SECRET 和 JWT_EXPIRES_IN）
  const token = jwt.sign(
    { userId: user._id, username: user.username },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  );

  return token;
};

// ==================== 文章服务 ====================

/**
 * 创建文章：需要提供标题、内容、作者ID
 */
exports.createPost = async (title, content, authorId) => {
  const newPost = new Post({
    title,
    content,
    author: authorId,
  });

  await newPost.save();
  return newPost;
};

/**
 * 删除文章：只允许文章作者删除自己的文章
 */
exports.deletePost = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new Error("文章不存在");
  }

  // 检查是否是文章作者
  if (post.author.toString() !== userId) {
    throw new Error("只有文章作者才能删除此文章");
  }

  await Post.findByIdAndDelete(postId);
  return { message: "文章删除成功", deletedPostId: postId };
};

/**
 * 获取所有文章
 */
exports.getAllPosts = async () => {
  return await Post.find().populate("author", "username");
};

/**
 * 获取单个文章详情
 */
exports.getPostById = async (postId) => {
  return await Post.findById(postId).populate("author", "username");
};
