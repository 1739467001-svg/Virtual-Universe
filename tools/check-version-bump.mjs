// ---------- 发布版本号守卫 ----------
// 背景：静态资源都带 ?v= 参数（避免浏览器缓存旧代码），但这也意味着
// **每次修改了 src/ 或 index.html，都必须递增版本号**，否则用户拿到的是旧版本。
// 这个错误很隐蔽：本地开发（强制刷新）看不出来，线上却表现为"新功能没有"。
// 本脚本比对 HEAD 与 HEAD~1 的版本号，若代码变了而版本号没变 → CI 失败。
// 用法：node tools/check-version-bump.mjs

import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..");

function git(...args) {
  return execSync(`git -C "${REPO}" ${args.join(" ")}`, { encoding: "utf8" }).trim();
}

function versionAt(ref) {
  try {
    const src = git("show", `${ref}:index.html`);
    const m = src.match(/\?v=([A-Za-z0-9._-]+)/);
    return m ? m[1] : null;
  } catch (e) {
    return null;
  }
}

// 本次提交里是否改动了会影响运行时代码的文件
let changedFiles = "";
try {
  changedFiles = git("diff", "--name-only", "HEAD~1", "HEAD");
} catch (e) {
  console.log("· 无法比较历史提交（首次提交或浅克隆），跳过版本号守卫");
  process.exit(0);
}

const CODE_PATTERN = /^(src\/|index\.html$|manifest\.webmanifest$)/;
const touched = changedFiles.split("\n").filter((f) => CODE_PATTERN.test(f));

if (!touched.length) {
  console.log("· 本次提交未改动运行时代码，无需递增版本号");
  process.exit(0);
}

const current = versionAt("HEAD");
const previous = versionAt("HEAD~1");

if (!current) {
  console.error("❌ index.html 中找不到 ?v= 版本号");
  process.exit(1);
}

if (current === previous) {
  console.error(`❌ 本次提交修改了运行时代码（${touched.join(", ")}），但版本号没有递增（仍为 ${current}）。`);
  console.error("   请执行：node tools/bump-version.mjs <新版本号>");
  process.exit(1);
}

console.log(`✅ 版本号已递增：${previous} → ${current}（改动：${touched.join(", ")}）`);
