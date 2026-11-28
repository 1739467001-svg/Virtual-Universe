// ---------- 模块导出一致性自检 ----------
// 为什么需要它：ES module 的静态导入是**链接期**检查——只要有一个导入名对不上，
// 整个模块图都不会执行，页面表现为「加载中」卡死或白屏，而且**不会抛出可见错误**。
// 这类问题靠人工点击很难稳定复现（容易和缓存问题混在一起），因此用脚本在 CI 里硬性拦截。
// 用法：node tools/check-module-exports.mjs

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..");

/** 静态提取一个模块里所有 export 出来的名字（不依赖能否 import） */
function exportedNames(file) {
  const rel = file.startsWith("src/") ? file : `src/${file}`;
  const src = readFileSync(resolve(REPO, rel), "utf8");
  const names = new Set();
  const patterns = [
    /export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g,
    /export\s+(?:const|let|var|class)\s+([A-Za-z_$][\w$]*)/g,
    /export\s*\{([^}]+)\}/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src)) !== null) {
      for (const part of m[1].split(",")) {
        const name = part.trim().split(/\s+as\s+/).pop().trim();
        if (name) names.add(name);
      }
    }
  }
  return names;
}

// 各模块期望导出的名字（与实际 import 语句保持一致）
const EXPECTED = {
  "data.js": ["SUN", "PLANETS", "DWARFS"],
  "ephemeris.js": ["helioLongitude", "earthDistanceAU", "sunDistanceAU"],
  "music.js": ["createAmbientMusic"],
  "report.js": ["markExplained", "recordAnswer", "getReport", "reportText", "clearReport"],
  "knowledge.js": ["offlineExplain", "offlineQuiz", "KNOWLEDGE", "KNOWLEDGE_COUNT"],
  "ai.js": [
    "aiExplain", "aiQuiz",
    "AI_LEVELS", "AI_LEVELS_EN", "LEVELS", "LEVELS_EN",
    "getOpenRouterConfig", "saveOpenRouterConfig", "DEFAULT_OPENROUTER_MODEL",
  ],
  "textures.js": [
    "planetTexture", "cloudTexture", "ringTexture", "sunTexture",
    "earthNightTexture", "earthNormalTexture", "earthSpecularTexture",
    "moonTexture", "gasAtmosphereTexture", "redSpotTexture",
  ],
};

let failures = 0;

for (const [file, expected] of Object.entries(EXPECTED)) {
  const actual = exportedNames(file);
  const missing = expected.filter((n) => !actual.has(n));
  if (missing.length) {
    console.error(`❌ ${file} 缺少导出：${missing.join(", ")}`);
    failures++;
  } else {
    console.log(`✅ ${file}（${expected.length} 个导出齐全）`);
  }
}

// 关键校验：每个 import 语句里的名字，都必须真的存在于被导入模块中
const IMPORT_SOURCES = {
  "src/main.js": ["src/data.js", "src/textures.js", "src/ephemeris.js", "src/music.js"],
  "src/ai-ui.js": ["src/ai.js", "src/report.js"],
  "src/ai.js": ["src/knowledge.js"],
};

for (const [importer, sources] of Object.entries(IMPORT_SOURCES)) {
  const src = readFileSync(resolve(REPO, importer), "utf8");
  for (const target of sources) {
    const re = new RegExp(
      `import\\s*\\{([^}]+)\\}\\s*from\\s*"\\.\\/${target.split("/").pop().replace(/\.js$/, "")}\\.js[^"]*"`
    );
    const m = src.match(re);
    if (!m) continue;
    const names = m[1].split(",").map((s) => s.trim()).filter(Boolean);
    const actual = exportedNames(target);
    const bad = names.filter((n) => !actual.has(n));
    if (bad.length) {
      console.error(`❌ ${importer} 从 ${target} 导入了不存在的名字：${bad.join(", ")}`);
      failures++;
    } else {
      console.log(`✅ ${importer} → ${target} 的导入名全部有效（${names.length} 个）`);
    }
  }
}

if (failures) {
  console.error(`\n❌ 模块导出一致性检查失败：${failures} 处问题`);
  process.exit(1);
}
console.log("\n✅ 模块导出一致性检查全部通过");

