// 1. 注意：这里引入的是 fs 模块的 promises 版本
const fs = require("fs").promises;
const path = require("path");

// 目标文件夹路径
const targetDir = path.join(__dirname, "my_downloads");

// 分类规则
const ruleMap = {
  ".jpg": "Images",
  ".png": "Images",
  ".txt": "Docs",
  ".pdf": "Docs",
};

// 2. 定义一个 async 异步函数，这样内部才能使用 await
async function startClassification() {
  try {
    console.log("🚀 开始自动化文件分类...");

    // 3. 读取文件夹（用 await 代替回调）
    const files = await fs.readdir(targetDir);
    console.log("找到的文件有:", files);

    // 4. 遍历文件
    for (const file of files) {
      const oldPath = path.join(targetDir, file);
      const ext = path.extname(file);
      const folderName = ruleMap[ext];

      // 如果不在规则内，跳过
      if (!folderName) continue;

      const targetFolder = path.join(targetDir, folderName);

      // 5. 检查文件夹是否存在并创建
      // 注意：因为 fs.promises 里面没有 exists 异步方法，
      // 行业标准做法是直接去尝试创建，如果文件夹已存在，它会报错，我们忽略那个特定错误即可。
      // 或者我们可以用一个简单的 try...catch 来包住创建逻辑。
      try {
        await fs.mkdir(targetFolder);
        console.log(`📁 创建了新文件夹: ${folderName}`);
      } catch (mkdirErr) {
        // EEXIST 意思是文件夹已经存在，这种情况下我们不需要报错，直接跳过
        if (mkdirErr.code !== "EEXIST") throw mkdirErr;
      }

      const newPath = path.join(targetFolder, file);

      // 6. 移动文件（用 await 代替回调）
      await fs.rename(oldPath, newPath);
      console.log(`✅ 成功将 ${file} 移动至 ${folderName}/`);
    }

    console.log("✨ 所有文件分类完毕！");
  } catch (err) {
    // 统一捕获这套流程中出现的任何错误（比如读取失败、移动失败等）
    console.error("❌ 运行过程中发生错误:", err);
  }
}

// 7. 执行这个异步主函数
startClassification();
