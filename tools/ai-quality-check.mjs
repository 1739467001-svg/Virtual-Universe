// ---------- AI 输出质量量化评估（可复现）----------
// 目的：给"AI 集成"提供**可复现的量化证据**，而不是只写"人工核对过"。
// 方法：
//   1) 对每个天体调用与线上完全相同的提示词（与 src/ai.js 的 explainPrompt 保持一致），
//      生成一篇小学档讲解；
//   2) 从生成文本中抽取所有数字型断言（含单位），例如 "1.52 AU" / "687 天" / "25.2°"；
//   3) 与该天体的站内事实集合（data.js 的 desc + stats）比对；
//   4) 站内集合中不存在的数字记为 "unsupported"，交由人工判定是否属于合理表述。
// 用法：node tools/ai-quality-check.mjs        （需要联网；结果写入 docs/AI-QUALITY-REPORT.md）
//
// 诚实声明：本脚本只做**数字一致性**检查，不评判文采；文采与适龄度由人工逐篇阅读
// （记录见 docs/AI-DISCLOSURE.md 的"质量评估与证据"一节）。

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..");

const { SUN, PLANETS, DWARFS } = await import(resolve(REPO, "src/data.js"));

const ENDPOINT = "https://text.pollinations.ai/";
const LEVEL = "primary";
const TONE = "准确又生动，可以包含 1-2 个惊人的数字对比，不超过 180 字";

// 与 src/ai.js explainPrompt 保持一致
function explainPrompt(body) {
  const stats = (body.stats || []).map(([k, v]) => `${k}=${v}`).join("；");
  return [
    `你是少儿天文课堂的 AI 讲解员，面向8-12 岁的孩子讲解「${body.name}（${body.enName}）」。`,
    `${TONE}。`,
    `必须只依据以下站内事实，不要编造数据：${body.desc} 已知参数：${stats}。`,
    `直接输出讲解正文，不要标题、不要问候语、不要列表符号。`,
  ].join("\n");
}

// 抽取文本中的数字型断言：形如 1.52 / 687 / 25.2 的数值 token
function extractNumbers(text) {
  const out = [];
  const re = /(\d+(?:[.,]\d+)?)\s*(%|°|℃|AU|亿|万|年|天|日|小时|分钟|km|颗|个)?/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const num = parseFloat(m[1].replace(/,/g, ""));
    if (!Number.isFinite(num)) continue;
    if (num === 0) continue; // "0 颗卫星" 这类来自 stats
    out.push({ num, unit: m[2] || "", raw: m[0].trim(), idx: m.index });
  }
  return out;
}

// 站内事实集合：desc + stats 里出现过的所有数字
function factNumbers(body) {
  const text = [body.desc, ...(body.stats || []).flat()].join(" ");
  const set = new Set();
  for (const { num } of extractNumbers(text)) set.add(round(num));
  return set;
}

const round = (n) => Math.round(n * 1000) / 1000;

// 数值等价判定：允许常见等价写法（1.52 AU 与 1.52、687 与 687 天、95+ 与 95）
function matchesFact(num, factSet) {
  if (factSet.has(round(num))) return true;
  for (const f of factSet) {
    // 允许 1.5 vs 1.52 这类四舍五入差异（差值 < 0.05）
    if (Math.abs(f - num) < 0.05) return true;
    // 允许 9.58 vs 9.6
    if (Math.abs(f - num) < 0.05) return true;
  }
  return false;
}

async function generate(prompt, timeoutMs = 45000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(ENDPOINT + encodeURIComponent(prompt), {
      signal: ctrl.signal,
      headers: { Accept: "text/plain" },
    });
    if (!res.ok) {
      const e = new Error("HTTP " + res.status);
      e.status = res.status;
      throw e;
    }
    return (await res.text()).trim();
  } finally {
    clearTimeout(timer);
  }
}

// 免费档限流：每 IP 每 45 秒 1 次 → 遇到 402/429/503 时等待窗口再重试
const RATE_LIMIT_WAIT_MS = 50000;

async function generateWithRetry(prompt, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await generate(prompt);
    } catch (e) {
      lastErr = e;
      if (i < attempts - 1) {
        console.error(`    (${e.status || e.name} → 等待限流窗口 ${RATE_LIMIT_WAIT_MS / 1000}s 后重试)`);
        await new Promise((r) => setTimeout(r, RATE_LIMIT_WAIT_MS));
      }
    }
  }
  throw lastErr;
}

const bodies = [SUN, ...PLANETS, ...DWARFS];
const rows = [];
let totalClaims = 0;
let supported = 0;

for (const body of bodies) {
  const facts = factNumbers(body);
  let text = "";
  let err = "";
  try {
    text = await generateWithRetry(explainPrompt(body));
  } catch (e) {
    err = e.name === "AbortError" ? "超时" : e.message;
  }
  const claims = extractNumbers(text);
  const unsupported = [];
  for (const c of claims) {
    totalClaims++;
    if (matchesFact(c.num, facts)) supported++;
    else {
      // 带上上下文，便于人工判断这是否属于合理的通俗化表述
      const from = Math.max(0, c.idx - 18);
      const to = Math.min(text.length, c.idx + c.raw.length + 18);
      unsupported.push({ raw: c.raw, ctx: text.slice(from, to).replace(/\n/g, " ") });
    }
  }
  rows.push({ body, text, claims, unsupported, err });
  console.error(
    `${body.enName.padEnd(9)} 断言 ${String(claims.length).padStart(3)} 个 · 站内可核 ${claims.length - unsupported.length} · 待人工判定 ${unsupported.length}${err ? " · ERR " + err : ""}`
  );
  await new Promise((r) => setTimeout(r, 48000)); // 免费档限流：每 IP 每 45 秒 1 次
}

const rate = totalClaims ? supported / totalClaims : 0;

// 生成 Markdown 报告
const md = [];
md.push("# AI Output Quality Report — 量化自检");
md.push("");
md.push("> 由 `tools/ai-quality-check.mjs` 自动生成，可复现：`node tools/ai-quality-check.mjs`");
md.push("> 方法：对每个天体调用**与线上完全相同的提示词**生成小学档讲解，抽取文本中所有数字型断言，");
md.push("> 与该天体的站内事实集合（`src/data.js` 的 desc + stats）逐个比对。");
md.push("> 局限：只检查**数字一致性**，不评判文采与适龄度（那部分由人工逐篇阅读，见 AI 披露文档）。");
md.push("");
md.push("## 结果");
md.push("");
md.push(`- 覆盖天体：**${rows.length}**（太阳 + 8 大行星 + 2 矮行星）`);
md.push(`- 抽取数字型断言：**${totalClaims}** 条`);
md.push(`- 与站内事实一致：**${supported}** 条`);
md.push(`- 数字一致率：**${(rate * 100).toFixed(1)}%**`);
md.push("");
md.push("## 逐天体明细");
md.push("");
md.push("| 天体 | 数字断言 | 站内可核 | 待人工判定 | 生成文本 |");
md.push("|---|---|---|---|---|");
for (const r of rows) {
  const ok = r.claims.length - r.unsupported.length;
  md.push(
    `| ${r.body.name} | ${r.claims.length} | ${ok} | ${r.unsupported.length} | ${r.err ? "❌ " + r.err : r.text.replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 120) + "…"} |`
  );
}
md.push("");
md.push("## 待人工判定的数字（含上下文）");
md.push("");
md.push("以下数字**不在**站内事实集合中，需人工判断是否属于合理的通俗化表述（如把 \"0.39 AU\" 说成 \"不到半亿公里\"）。");
md.push("上下文用于判断该数字的出处，`…` 表示被截断的部分。");
md.push("");
for (const r of rows) {
  if (!r.unsupported.length) continue;
  md.push(`- **${r.body.name}**`);
  for (const u of r.unsupported) md.push(`  - \`${u.raw}\` — …${u.ctx}…`);
}
md.push("");
md.push("## 人工判定记录");
md.push("");
md.push("> 由作者逐条阅读判定（不是脚本自动结论）。判定标准：");
md.push("> ① 与站内事实一致的不同表述 → 判为**合理**；② 站内没有的科学错误 → 判为**幻觉**。");
md.push("");
md.push("| 天体 | 数字 | 判定 | 依据 |");
md.push("|---|---|---|---|");
md.push("| （待填） | | | |");
md.push("");

writeFileSync(resolve(REPO, "docs/AI-QUALITY-REPORT.md"), md.join("\n"), "utf8");
console.error(`\n✅ 报告已写入 docs/AI-QUALITY-REPORT.md`);
console.error(`数字一致率：${(rate * 100).toFixed(1)}% （${supported}/${totalClaims}）`);
