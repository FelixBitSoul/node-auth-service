const authService = require("../services/auth.service");

// ==================== 认证控制器 ====================

/**
 * 处理用户注册请求
 */
exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "用户名和密码不能为空" });
    }

    const newUser = await authService.registerUser(username, password);
    res.status(201).json({ code: 201, message: "注册成功", data: newUser });
  } catch (err) {
    res.status(400).json({ code: 400, error: err.message });
  }
};

/**
 * 处理用户登录请求
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "用户名和密码不能为空" });
    }

    const token = await authService.loginUser(username, password);
    res.json({ code: 200, message: "登录成功", token });
  } catch (err) {
    res.status(400).json({ code: 400, error: err.message });
  }
};

// ==================== 文章控制器 ====================

/**
 * 创建文章
 */
exports.createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title) {
      return res.status(400).json({ error: "文章标题不能为空" });
    }

    const post = await authService.createPost(title, content, req.user.userId);
    res.status(201).json({ code: 201, message: "文章发布成功", data: post });
  } catch (err) {
    res.status(500).json({ code: 500, error: err.message });
  }
};

/**
 * 删除文章
 */
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await authService.deletePost(id, req.user.userId);
    res.json({ code: 200, message: result.message, data: result });
  } catch (err) {
    if (err.message === "文章不存在") {
      return res.status(404).json({ code: 404, error: err.message });
    }
    if (err.message.includes("只有文章作者")) {
      return res.status(403).json({ code: 403, error: err.message });
    }
    res.status(500).json({ code: 500, error: err.message });
  }
};

/**
 * 获取所有文章
 */
exports.getAllPosts = async (req, res) => {
  try {
    const posts = await authService.getAllPosts();
    res.json({ code: 200, data: posts });
  } catch (err) {
    res.status(500).json({ code: 500, error: err.message });
  }
};

/**
 * 获取单个文章详情
 */
exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await authService.getPostById(id);

    if (!post) {
      return res.status(404).json({ code: 404, error: "文章不存在" });
    }

    res.json({ code: 200, data: post });
  } catch (err) {
    res.status(500).json({ code: 500, error: err.message });
  }
};
