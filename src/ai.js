// ---------- AI 星际讲解员 & 小测（多通道 + 离线兜底）----------
// 通道链（按顺序尝试，全部失败则降级到站内知识库）：
//   ① Pollinations.ai  —— 默认通道，免费匿名档，浏览器直连、CORS 开放、无需 API key
//   ② OpenRouter       —— 可选通道，用户自填 key 后启用（key 只存本机 localStorage，不入库）
//   ③ 站内知识库        —— 永远可用的离线兜底（见 src/knowledge.js），保证讲解/小测永不空白
// 失败处理：每通道 45 秒超时 + 503/429 指数退避重试 → 切换下一通道 → 全部失败时用离线兜底，
//          并在 UI 上明确标注当前内容来源（不把兜底内容伪装成 AI 输出）。
// 合规：仓库内不含任何 API key / 密码，浏览器直连模型服务，服务端不落用户数据。

import { offlineExplain, offlineQuiz } from "./knowledge.js?v=20261128h";

const POLLINATIONS_ENDPOINT = "https://text.pollinations.ai/";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const AI_TIMEOUT_MS = 45000;
const AI_RETRIES = 2; // 503 偶发，自动退避重试
const KEY_STORE = "solarTales.openrouterKey";
const MODEL_STORE = "solarTales.openrouterModel";
const DEFAULT_OPENROUTER_MODEL = "gpt-4o-mini";

// 免费通道的频率限制：Pollinations 匿名档为「每 IP 每 45 秒 1 次」，
// 超频会返回 402 (Free limit reached) 或 503。据此采用更长的退避与本地缓存。
const RATE_LIMIT_CODES = new Set([402, 429]);
const RATE_LIMIT_BACKOFF_MS = [8000, 20000, 40000]; // 限流专用退避阶梯
const NORMAL_BACKOFF_MS = [2500, 5000];
const CACHE_TTL_MS = 10 * 60 * 1000; // 同一星球同一档位 10 分钟内复用结果
const CACHE_PREFIX = "solarTales.cache.";

export const LEVELS = {
  kid: { label: "🧒 幼儿", age: "5-6 岁", tone: "用最简单的词，多打比方，句子很短，可以有一点点拟人化，不超过 120 字" },
  primary: { label: "🎓 小学", age: "8-12 岁", tone: "准确又生动，可以包含 1-2 个惊人的数字对比，不超过 180 字" },
  teen: { label: "🔬 中学", age: "13-18 岁", tone: "可以引入物理与天文概念（如引力、轨道、大气成分），保持严谨，不超过 220 字" },
};

// 英文档位（面向国际评审 / 英语课堂）：语气要求与语言一致
export const LEVELS_EN = {
  kid: { label: "🧒 Toddler", age: "5-6 years old", tone: "Use the simplest possible words, lots of comparisons to everyday things, very short sentences, no jargon, under 60 words" },
  primary: { label: "🎓 Primary", age: "8-12 years old", tone: "Accurate and vivid, may include 1-2 surprising number comparisons, under 90 words" },
  teen: { label: "🔬 Teen", age: "13-18 years old", tone: "May introduce physics and astronomy concepts (gravity, orbits, atmospheric composition); stay rigorous, under 110 words" },
};

/** 站内事实块：英文模式用英文描述，保证注入的事实本身也是英文 */
function factBlock(body, lang) {
  const stats = (body.stats || []).map(([k, v]) => `${k}=${v}`).join("；");
  if (lang === "en") {
    return `Known facts — use ONLY these, do not invent any other numbers: ${body.enDesc || body.desc} Parameters: ${stats}.`;
  }
  return `必须只依据以下站内事实，不要编造数据：${body.desc} 已知参数：${stats}。`;
}

// 组装讲解提示词：注入站内已有事实（data.js 的 desc/stats），约束幻觉空间
function explainPrompt(body, levelKey, lang) {
  if (lang === "en") {
    const lv = LEVELS_EN[levelKey] || LEVELS_EN.primary;
    return [
      `You are an AI space explainer for a kids' astronomy class, explaining "${body.name} (${body.enName})" to children aged ${lv.age}.`,
      `${lv.tone}.`,
      factBlock(body, "en"),
      `Write the explanation in English. Output only the explanation text — no title, no greeting, no bullet points.`,
    ].join("\n");
  }
  const lv = LEVELS[levelKey] || LEVELS.primary;
  return [
    `你是少儿天文课堂的 AI 讲解员，面向${lv.age}的孩子讲解「${body.name}（${body.enName}）」。`,
    `${lv.tone}。`,
    factBlock(body, "zh"),
    `直接输出讲解正文，不要标题、不要问候语、不要列表符号。`,
  ].join("\n");
}

// 组装小测提示词：严格 JSON，便于前端解析
function quizPrompt(body, lang) {
  const stats = (body.stats || []).map(([k, v]) => `${k}=${v}`).join("；");
  if (lang === "en") {
    return [
      `Write 3 multiple-choice questions about "${body.name} (${body.enName})" for children aged 8-12.`,
      `Output ONLY a JSON array, no other text and no code fences, in this format:`,
      `[{"q":"question","options":["A","B","C","D"],"answer":0,"explain":"one short sentence"}]`,
      `answer is the index (0-3) of the correct option. Questions must use ONLY these facts: ${body.enDesc || body.desc} Parameters: ${stats}.`,
      `Write the questions, options and explanations in English.`,
    ].join("\n");
  }
  return [
    `针对「${body.name}（${body.enName}）」出 3 道适合 8-12 岁孩子的单选题。`,
    `严格只输出 JSON 数组，不要任何其他文字或代码块标记，格式：`,
    `[{"q":"题目","options":["选项A","选项B","选项C","选项D"],"answer":0,"explain":"一句话解析"}]`,
    `answer 为 0-3 的正确选项下标。题目必须只依据以下事实：${body.desc} 参数：${stats}。`,
  ].join("\n");
}

// ---------- 用户可选的 OpenRouter 通道（key 仅存本机）----------
export function getOpenRouterConfig() {
  try {
    const key = localStorage.getItem(KEY_STORE) || "";
    const model = localStorage.getItem(MODEL_STORE) || DEFAULT_OPENROUTER_MODEL;
    return { key: key.trim(), model };
  } catch (e) {
    return { key: "", model: DEFAULT_OPENROUTER_MODEL };
  }
}

export function saveOpenRouterConfig(key, model) {
  try {
    if (key && key.trim()) {
      localStorage.setItem(KEY_STORE, key.trim());
      localStorage.setItem(MODEL_STORE, (model || DEFAULT_OPENROUTER_MODEL).trim());
      return true;
    }
    localStorage.removeItem(KEY_STORE);
    localStorage.removeItem(MODEL_STORE);
    return true;
  } catch (e) {
    return false;
  }
}

// ---------- 底层请求 ----------
function withTimeout(ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, done: () => clearTimeout(timer) };
}

// 单个通道的一次尝试（不含重试）
async function callPollinations(prompt) {
  const t = withTimeout(AI_TIMEOUT_MS);
  try {
    const res = await fetch(POLLINATIONS_ENDPOINT + encodeURIComponent(prompt), {
      signal: t.signal,
      headers: { Accept: "text/plain" },
    });
    if (RATE_LIMIT_CODES.has(res.status)) {
      const e = new Error(`通道限流（${res.status}）`);
      e.rateLimited = true;
      throw e;
    }
    if (res.status === 503) throw new Error(`服务繁忙（503）`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = (await res.text()).trim();
    if (!text) throw new Error("空响应");
    return text;
  } finally {
    t.done();
  }
}

async function callOpenRouter(prompt, cfg) {
  const t = withTimeout(AI_TIMEOUT_MS);
  try {
    const res = await fetch(OPENROUTER_ENDPOINT, {
      method: "POST",
      signal: t.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.key}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 500,
      }),
    });
    if (res.status === 503 || res.status === 429) throw new Error(`服务繁忙（${res.status}）`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = (data?.choices?.[0]?.message?.content || "").trim();
    if (!text) throw new Error("空响应");
    return text;
  } finally {
    t.done();
  }
}

// ---------- 本地缓存（避开免费通道的 45 秒限流）----------
function cacheKey(scope, body, levelKey) {
  return `${CACHE_PREFIX}${scope}.${String(body.enName || body.name)}.${levelKey || "default"}`;
}

function readCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const hit = JSON.parse(raw);
    if (!hit || typeof hit.text !== "string") return null;
    if (Date.now() - (hit.ts || 0) > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return hit;
  } catch (e) {
    return null;
  }
}

function writeCache(key, text, channel) {
  try {
    localStorage.setItem(key, JSON.stringify({ text, channel, ts: Date.now() }));
  } catch (e) {
    /* 存储不可用时忽略缓存 */
  }
}

// 通道链：依次尝试，onRetry(通道名, 第几次, 是否限流) 用于 UI 提示
async function runChain(prompt, { onRetry, onChannel } = {}) {
  const cfg = getOpenRouterConfig();
  const channels = [
    { id: "pollinations", name: "Pollinations.ai", run: () => callPollinations(prompt) },
  ];
  if (cfg.key) {
    channels.push({ id: "openrouter", name: "OpenRouter", run: () => callOpenRouter(prompt, cfg) });
  }

  let lastErr = null;
  for (const ch of channels) {
    if (onChannel) onChannel(ch.name);
    for (let i = 0; i <= AI_RETRIES; i++) {
      try {
        const text = await ch.run();
        return { text, channel: ch.name };
      } catch (e) {
        lastErr = e;
        if (i < AI_RETRIES) {
          if (onRetry) onRetry(ch.name, i + 1, !!e.rateLimited);
          // 限流用更长的退避阶梯，普通错误用短退避
          const ladder = e.rateLimited ? RATE_LIMIT_BACKOFF_MS : NORMAL_BACKOFF_MS;
          const wait = ladder[Math.min(i, ladder.length - 1)];
          await new Promise((r) => setTimeout(r, wait));
        }
      }
    }
    // 当前通道彻底失败 → 试下一个通道
  }
  throw lastErr || new Error("AI 服务不可达");
}

// ---------- 对外 API ----------
// 返回 { text, source }，source ∈ "pollinations" | "openrouter" | "offline" | "cache"
export async function aiExplain(body, levelKey, { onRetry, onChannel, lang } = {}) {
  const language = lang === "en" ? "en" : "zh";
  // 命中缓存 → 直接返回，不占用免费通道的限流额度
  const ck = cacheKey("explain", body, `${levelKey}.${language}`);
  const hit = readCache(ck);
  if (hit) return { text: hit.text, source: hit.channel || "cache", cached: true };

  try {
    const r = await runChain(explainPrompt(body, levelKey, language), { onRetry, onChannel });
    writeCache(ck, r.text, r.channel);
    return { text: r.text, source: r.channel };
  } catch (e) {
    // 所有在线通道失败 → 降级到站内知识库（内容依然来自站内真实数据）
    return { text: offlineExplain(body, levelKey, language), source: "offline", error: e };
  }
}

export async function aiQuiz(body, { onRetry, onChannel, lang } = {}) {
  const language = lang === "en" ? "en" : "zh";
  const ck = cacheKey("quiz", body, `q.${language}`);
  const hit = readCache(ck);
  if (hit && Array.isArray(hit.items)) {
    return { items: hit.items, source: hit.channel || "cache", cached: true };
  }

  try {
    const r = await runChain(quizPrompt(body, language), { onRetry, onChannel });
    const m = r.text.match(/\[[\s\S]*\]/);
    if (!m) throw new Error("返回内容不含 JSON 数组");
    const arr = JSON.parse(m[0]);
    const clean = arr
      .filter((t) => t && Array.isArray(t.options) && t.options.length === 4 && Number.isInteger(t.answer))
      .map((t) => ({ q: String(t.q), options: t.options.map(String), answer: t.answer, explain: String(t.explain || "") }));
    if (!clean.length) throw new Error("题目结构不完整");
    const items = clean.slice(0, 3);
    writeCache(ck, items, r.channel);
    return { items, source: r.channel };
  } catch (e) {
    const items = offlineQuiz(body, language);
    if (!items.length) {
      // 英文模式下若没有收录离线题库，回退到中文题库并如实说明
      if (language === "en") {
        const zhItems = offlineQuiz(body, "zh");
        if (zhItems.length) {
          return { items: zhItems, source: "offline", error: e, fallbackNote: "en" };
        }
      }
      throw e;
    }
    return { items, source: "offline", error: e };
  }
}

export const AI_LEVELS = LEVELS;
export const AI_LEVELS_EN = LEVELS_EN;
export { DEFAULT_OPENROUTER_MODEL };
