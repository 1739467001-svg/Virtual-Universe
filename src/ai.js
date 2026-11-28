// ---------- AI 星际讲解员 & 小测 ----------
// 模型通道：Pollinations.ai 文本 API（OpenAI 兼容，免费匿名档，CORS 开放，无需 API key）。
// 说明：浏览器直连，服务端不落任何用户数据；失败时UI提供重试与降级文案（见 R5 证据）。

const AI_ENDPOINT = "https://text.pollinations.ai/";
const AI_TIMEOUT_MS = 45000;
const AI_RETRIES = 2; // 503 偶发，自动退避重试

const LEVELS = {
  kid: { label: "🧒 幼儿", age: "5-6 岁", tone: "用最简单的词，多打比方，句子很短，可以有一点点拟人化，不超过 120 字" },
  primary: { label: "🎓 小学", age: "8-12 岁", tone: "准确又生动，可以包含 1-2 个惊人的数字对比，不超过 180 字" },
  teen: { label: "🔬 中学", age: "13-18 岁", tone: "可以引入物理与天文概念（如引力、轨道、大气成分），保持严谨，不超过 220 字" },
};

// 组装讲解提示词：注入站内已有事实（data.js 的 desc/stats），约束幻觉空间
function explainPrompt(body, levelKey) {
  const lv = LEVELS[levelKey] || LEVELS.primary;
  const stats = (body.stats || []).map(([k, v]) => `${k}=${v}`).join("；");
  return [
    `你是少儿天文课堂的 AI 讲解员，面向${lv.age}的孩子讲解「${body.name}（${body.enName}）」。`,
    `${lv.tone}。`,
    `必须只依据以下站内事实，不要编造数据：${body.desc} 已知参数：${stats}。`,
    `直接输出讲解正文，不要标题、不要问候语、不要列表符号。`,
  ].join("\n");
}

// 组装小测提示词：严格 JSON，便于前端解析
function quizPrompt(body) {
  const stats = (body.stats || []).map(([k, v]) => `${k}=${v}`).join("；");
  return [
    `针对「${body.name}（${body.enName}）」出 3 道适合 8-12 岁孩子的单选题。`,
    `严格只输出 JSON 数组，不要任何其他文字或代码块标记，格式：`,
    `[{"q":"题目","options":["选项A","选项B","选项C","选项D"],"answer":0,"explain":"一句话解析"}]`,
    `answer 为 0-3 的正确选项下标。题目必须只依据以下事实：${body.desc} 参数：${stats}。`,
  ].join("\n");
}

// 底层请求：GET 文本，带超时 + 指数退避重试
async function askAI(prompt, { onRetry } = {}) {
  let lastErr = null;
  for (let i = 0; i <= AI_RETRIES; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), AI_TIMEOUT_MS);
    try {
      const res = await fetch(AI_ENDPOINT + encodeURIComponent(prompt), {
        signal: ctrl.signal,
        headers: { Accept: "text/plain" },
      });
      clearTimeout(timer);
      if (res.status === 503 || res.status === 429) throw new Error(`服务繁忙（${res.status}）`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = (await res.text()).trim();
      if (!text) throw new Error("空响应");
      return text;
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
      if (i < AI_RETRIES) {
        if (onRetry) onRetry(i + 1);
        await new Promise((r) => setTimeout(r, 2500 * (i + 1))); // 2.5s → 5s 退避
      }
    }
  }
  throw lastErr || new Error("AI 服务不可达");
}

// 对外：生成适龄讲解
export async function aiExplain(body, levelKey, { onRetry } = {}) {
  return askAI(explainPrompt(body, levelKey), { onRetry });
}

// 对外：生成 3 道小测题（防御性 JSON 提取，兼容模型偶尔带的代码块标记）
export async function aiQuiz(body, { onRetry } = {}) {
  const raw = await askAI(quizPrompt(body), { onRetry });
  const m = raw.match(/\[[\s\S]*\]/);
  if (!m) throw new Error("返回内容不含 JSON 数组");
  const arr = JSON.parse(m[0]);
  const clean = arr
    .filter((t) => t && Array.isArray(t.options) && t.options.length === 4 && Number.isInteger(t.answer))
    .map((t) => ({ q: String(t.q), options: t.options.map(String), answer: t.answer, explain: String(t.explain || "") }));
  if (!clean.length) throw new Error("题目结构不完整");
  return clean.slice(0, 3);
}

export const AI_LEVELS = LEVELS;
