const bcrypt = require("bcrypt");

function parseBcryptHash(hash) {
  // bcrypt 密文格式：$2b$10$<22字节盐><31字节哈希>
  return {
    raw: hash,
    version: hash.slice(0, 4),
    cost: hash.slice(4, 7),
    salt: hash.slice(7, 29),
    hash: hash.slice(29),
    fullSalt: hash.slice(0, 29),
  };
}

function printSection(title) {
  console.log("\n" + "=".repeat(58));
  console.log(title);
  console.log("=".repeat(58) + "\n");
}

async function generateSalt(cost) {
  console.log(
    `1. [生成随机盐] 选择成本因子 cost = ${cost}，并让 bcrypt 生成 22 字符盐`,
  );
  const salt = await bcrypt.genSalt(cost);
  console.log(`   👉 生成结果: ${salt}\n`);
  return salt;
}

async function hashWithSalt(password, salt) {
  console.log(`2. [哈希处理] 用密码和显式盐进行 hash 运算`);
  console.log(`   密码: ${password}`);
  console.log(`   盐: ${salt}`);
  const hash = await bcrypt.hash(password, salt);
  console.log(`   👉 生成 bcrypt 密文: ${hash}\n`);
  return hash;
}

async function comparePasswords(inputPassword, storedHash) {
  const { salt, fullSalt } = parseBcryptHash(storedHash);
  console.log(
    "3. [模拟 compare 内部] 从 storedHash 中提取 salt 并重新计算 hash",
  );
  console.log(`   从 storedHash 抽取 salt 部分: ${salt}`);
  console.log(`   storedHash 前 29 字符 (版本+cost+salt): ${fullSalt}`);

  const rehashed = await bcrypt.hash(inputPassword, fullSalt);
  console.log(`   重新计算的 hash: ${rehashed}`);
  console.log(`   原始存储 hash: ${storedHash}`);
  console.log(`   直接字符串对比结果: ${rehashed === storedHash}\n`);

  const isMatch = await bcrypt.compare(inputPassword, storedHash);
  return { isMatch, rehashed };
}

async function runBcryptVisualizer() {
  printSection("🚀 启动 Bcrypt 底层执行过程模拟器");

  const password = "felixPassword666";
  console.log(`【用户注册】Felix 输入密码: "${password}"\n`);

  printSection("阶段一：用户注册 - 生成盐并保存密码哈希");
  const cost = 10;
  const salt = await generateSalt(cost);
  const storedHash = await hashWithSalt(password, salt);

  const parsed = parseBcryptHash(storedHash);
  console.log("4. [拆解 bcrypt 密文结构]");
  console.log(`   ✅ 版本标识: ${parsed.version}`);
  console.log(`   ✅ 迭代成本: ${parsed.cost}`);
  console.log(`   ✅ 盐（22 字符）: ${parsed.salt}`);
  console.log(`   ✅ 内嵌盐部分: ${parsed.fullSalt}`);
  console.log(`   ✅ 实际密码哈希结果: ${parsed.hash}`);
  console.log(
    "   ⚠️ 注意：bcrypt 的整个盐信息被编码在前 29 个字符里，存储时只需要一串 60 字符的密文，不需要单独存盐字段。\n",
  );

  printSection("阶段二：正常登录 - 验证正确密码");
  const loginPassword = "felixPassword666";
  console.log(`【用户登录】Felix 再次输入密码: "${loginPassword}"\n`);
  console.log(
    "后端从数据库拿到 storedHash，然后执行 bcrypt.compare() 来验证密码。\n",
  );

  const loginResult = await comparePasswords(loginPassword, storedHash);
  console.log(
    `→ bcrypt.compare 结果: ${loginResult.isMatch ? "✅ 匹配成功，允许登录" : "❌ 不匹配，拒绝登录"}`,
  );

  printSection("阶段三：错误密码验证 - 重新计算但不匹配");
  const wrongPassword = "felixPassword888";
  console.log(`【错误尝试】黑客输入密码: "${wrongPassword}"\n`);

  const wrongResult = await comparePasswords(wrongPassword, storedHash);
  console.log(
    `→ bcrypt.compare 结果: ${wrongResult.isMatch ? "✅ 匹配成功（不应该）" : "❌ 不匹配，拒绝登录"}`,
  );
  console.log(
    "   这说明：即便使用相同的 salt，只要密码不同，最终生成的 bcrypt 输出也完全不同。\n",
  );

  printSection("补充说明：相同密码、相同盐是否一定同一个 hash？");
  const sameSaltHash = await bcrypt.hash(password, parsed.fullSalt);
  console.log(
    `   当密码相同且使用相同 fullSalt 时，生成 hash 是否一致？ ${sameSaltHash === storedHash}`,
  );
  console.log(`   重新生成的 hash: ${sameSaltHash}`);
  console.log(
    "   这说明 bcrypt 是确定性的：相同密码+相同 salt 会得到完全相同的密文。\n",
  );

  printSection("总结");
  console.log(
    "1. bcrypt.hash(password, salt) 会把密码和 salt 一起进行多轮计算，输出一个 60 字符的密文。\n",
  );
  console.log(
    "2. bcrypt 密文本身包含 salt，因此验证时只需要存储一条密文即可。\n",
  );
  console.log(
    "3. bcrypt.compare(password, storedHash) 的核心工作是：提取 salt、重新 hash、对比字符串。\n",
  );
  console.log(
    "4. 相同密码 + 相同 salt => 相同 hash；不同密码 + 相同 salt => 不同 hash。\n",
  );
  console.log(
    "5. bcrypt 的 cost 参数决定内部迭代次数，cost 越高，计算时间越长，安全性越强。\n",
  );
}

runBcryptVisualizer();
