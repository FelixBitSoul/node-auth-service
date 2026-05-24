const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const checkPermission = require("../middlewares/rbac.middleware");

// ==================== 认证路由 ====================

// POST /api/auth/register - 用户注册
router.post("/auth/register", authController.register);

// POST /api/auth/login - 用户登录
router.post("/auth/login", authController.login);

// ==================== 文章路由 ====================

// POST /api/posts - 创建文章（需要认证和权限）
router.post(
  "/posts",
  authMiddleware,
  checkPermission("create_post"),
  authController.createPost,
);

// GET /api/posts - 获取所有文章
router.get("/posts", authController.getAllPosts);

// GET /api/posts/:id - 获取单个文章详情
router.get("/posts/:id", authController.getPostById);

// DELETE /api/posts/:id - 删除文章（需要认证和权限）
router.delete(
  "/posts/:id",
  authMiddleware,
  checkPermission("delete_post"),
  authController.deletePost,
);

module.exports = router;
