const User = require("../models/user.model");

const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId).populate({
        path: "roles",
        populate: { path: "permissions" },
      });

      if (!user) return res.status(404).json({ error: "用户不存在" });

      const ownedPermissions = user.roles.flatMap((role) =>
        role.permissions.map((p) => p.name),
      );

      console.log(
        `[权限审计] 用户 ${user.username} 尝试访问需要 [${requiredPermission}] 的接口`,
      );
      console.log(`[权限审计] 该用户实际拥有的权限集:`, ownedPermissions);

      if (ownedPermissions.includes(requiredPermission)) {
        console.log("✅ 权限匹配，放行！");
        return next();
      }

      console.log("❌ 权限不足，拦截！");
      return res
        .status(403)
        .json({ code: 403, error: "权限不足：你没有权限执行此操作！" });
    } catch (err) {
      return res.status(500).json({ error: "服务器权限校验异常" });
    }
  };
};

module.exports = checkPermission;
