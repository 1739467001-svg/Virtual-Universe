// ---------- 发布版本号统一更新 ----------
// 为什么要统一：静态资源带 ?v= 参数可以避免浏览器/代理缓存旧代码，
// 但也意味着**每次发布都必须递增版本号**，否则用户会拿到旧版本。
// 这个脚本把所有引用点一次性改掉，避免漏改某个 import 导致新旧模块混用
// （那种混用会触发 ES module 链接错误，整个应用静默失效）。
// 用法：node tools/bump-version.mjs 20261128d

import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..");
const version = process.argv[2];

if (!version || !/^[A-Za-z0-9._-]+$/.test(version)) {
  console.error("用法：node tools/bump-version.mjs <version>   例如 20261128d");
  process.exit(1);
}

const files = ["index.html", "src/main.js", "src/ai.js", "src/ai-ui.js"];
const re = /(\?v=)[A-Za-z0-9._-]+/g;
let changed = 0;

for (const f of files) {
  const p = resolve(REPO, f);
  const before = readFileSync(p, "utf8");
  const after = before.replace(re, `$1${version}`);
  if (after !== before) {
    writeFileSync(p, after, "utf8");
    const n = (before.match(re) || []).length;
    console.log(`✅ ${f}：更新 ${n} 处版本引用`);
    changed += n;
  } else {
    console.log(`·  ${f}：无版本引用`);
  }
}

// 校验：所有 ?v= 必须一致
const versions = new Set();
for (const f of files) {
  const src = readFileSync(resolve(REPO, f), "utf8");
  for (const m of src.matchAll(/\?v=([A-Za-z0-9._-]+)/g)) versions.add(m[1]);
}
if (versions.size > 1) {
  console.error(`❌ 版本号不一致：${[...versions].join(", ")} —— 会导致新旧模块混用！`);
  process.exit(1);
}
console.log(`\n✅ 全部版本号统一为 ${version}（共 ${changed} 处）`);
