// ---------- AI 讲解员 & 星际小测 · UI 接线 ----------
// 监听 main.js 派发的 "body-selected" 事件；讲解/小测调用 src/ai.js 的多通道模型层。
// 来源诚实标注：在线通道输出标注模型名；离线兜底输出明确标注「站内知识库」，不伪装成 AI 生成。
// 失败路径（R5 证据）：所有在线通道超时/503 → 自动退避重试 → 切换下一通道 →
//          仍失败则降级到站内知识库并给出明确提示；主功能（漫游/信息卡）完全不受影响。

import { aiExplain, aiQuiz, AI_LEVELS, AI_LEVELS_EN, getOpenRouterConfig, saveOpenRouterConfig } from "./ai.js?v=20261128h";
import { markExplained, recordAnswer, getReport, reportText, clearReport } from "./report.js?v=20261128h";

const $ = (id) => document.getElementById(id);
const els = {
  output: $("ai-output"),
  quiz: $("ai-quiz"),
  explainBtn: $("ai-explain-btn"),
  quizBtn: $("ai-quiz-btn"),
  reportBtn: $("ai-report-btn"),
  report: $("ai-report"),
  level: $("ai-level"),
  lang: $("ai-lang"),
  channel: $("ai-channel"),
  orKey: $("or-key"),
  orModel: $("or-model"),
  orSave: $("or-save"),
  orStatus: $("or-status"),
};

// 当前讲解语言：zh（中文课堂）/ en（国际评审与英语课堂）
function currentLang() {
  return els.lang && els.lang.value === "en" ? "en" : "zh";
}
function levelsFor(lang) {
  return lang === "en" ? AI_LEVELS_EN : AI_LEVELS;
}

let currentBody = null;
let explainSeq = 0; // 防止连点/换星导致的旧响应覆盖新卡片
let quizSeq = 0;

// AI 返回文本先转义再进 innerHTML：防止标签破坏信息卡布局/注入脚本
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function resetAI() {
  els.output.classList.add("hidden");
  els.output.innerHTML = "";
  els.quiz.classList.add("hidden");
  els.quiz.innerHTML = "";
  els.explainBtn.disabled = false;
  els.quizBtn.disabled = false;
}

function setBusy(busy) {
  els.explainBtn.disabled = busy;
  els.quizBtn.disabled = busy;
}

// 来源标签：在线 = 模型名；离线 = 站内知识库（诚实标注）；缓存 = 说明来自本地缓存
function sourceTag(source, cached) {
  if (source === "offline") {
    return `<div class="ai-tag ai-tag-offline">📚 站内知识库 · 离线兜底</div>`;
  }
  if (cached || source === "cache") {
    return `<div class="ai-tag ai-tag-ai">💾 ${escapeHtml(source === "cache" ? "本地缓存" : source)} · 10 分钟内复用</div>`;
  }
  return `<div class="ai-tag ai-tag-ai">🤖 ${escapeHtml(source)} 生成</div>`;
}

// ---- 讲解 ----
async function runExplain() {
  if (!currentBody) return;
  const seq = ++explainSeq;
  const levelKey = els.level.value;
  const lang = currentLang();
  const lv = (levelsFor(lang)[levelKey] || levelsFor(lang).primary);
  const en = lang === "en";
  els.quiz.classList.add("hidden");
  els.quiz.innerHTML = "";
  els.output.classList.remove("hidden");
  els.output.classList.remove("ai-error");
  els.output.innerHTML = en
    ? `<span class="ai-status">🛰 Connecting to the AI explainer (${lv.label} mode)…</span>`
    : `<span class="ai-status">🛰 正在连接 AI 讲解员（${lv.label} 模式）…</span>`;
  setBusy(true);
  try {
    const res = await aiExplain(currentBody, levelKey, {
      lang,
      onChannel: (name) => {
        if (seq === explainSeq) {
          els.output.innerHTML = en
            ? `<span class="ai-status"> Generating the explanation via ${escapeHtml(name)}…</span>`
            : `<span class="ai-status">🛰 正在通过 ${escapeHtml(name)} 生成讲解…</span>`;
        }
      },
      onRetry: (name, n, rateLimited) => {
        if (seq === explainSeq) {
          els.output.innerHTML = rateLimited
            ? en
              ? `<span class="ai-status">⏳ Free channel rate-limited (1 reply per IP per 45s) — waiting before retry…</span>`
              : `<span class="ai-status">⏳ 免费通道限流中（每 IP 每 45 秒 1 次），正在等待后重试…</span>`
            : `<span class="ai-status">🛰 ${escapeHtml(name)} 信号不稳，第 ${n} 次重试…</span>`;
        }
      },
    });
    if (seq !== explainSeq) return; // 已切到其他天体，丢弃过期响应
    const note =
      res.source === "offline"
        ? en
          ? `<p class="ai-note">The online AI channel was unreachable, so the app fell back to its in-repo knowledge base (same real astronomy data as the app).</p>`
          : `<p class="ai-note">在线 AI 通道暂时不可达，已自动切换到站内知识库（内容同样来自本项目的真实天文数据）。</p>`
        : "";
    els.output.innerHTML = `${sourceTag(res.source, res.cached)}<p>${escapeHtml(res.text)}</p>${note}`;
    markExplained(currentBody);
    renderReport();
  } catch (e) {
    if (seq !== explainSeq) return;
    els.output.classList.add("ai-error");
    els.output.innerHTML =
      `<div class="ai-tag">🛰 AI 信号暂不可达</div>` +
      `<p>${e.name === "AbortError" ? "响应超时" : "连接 AI 服务失败"}：已自动重试并切换通道仍失败。漫游与信息卡功能不受影响，可稍后重试。</p>` +
      `<button id="ai-retry">🔁 重试</button>`;
    $("ai-retry").addEventListener("click", runExplain);
  } finally {
    if (seq === explainSeq) setBusy(false);
  }
}

// ---- 小测 ----
// 注意：只移除旧的题目节点，不要清空整个容器——容器里的来源标签（如「站内题库」）必须保留
function renderQuiz(items) {
  els.quiz.querySelectorAll(".quiz-item").forEach((el) => el.remove());
  items.forEach((t, ti) => {
    const box = document.createElement("div");
    box.className = "quiz-item";
    box.innerHTML = `<p class="quiz-q">${ti + 1}. ${escapeHtml(t.q)}</p>`;
    t.options.forEach((opt, oi) => {
      const b = document.createElement("button");
      b.className = "quiz-opt";
      b.textContent = String.fromCharCode(65 + oi) + ". " + opt;
      b.addEventListener("click", () => {
        if (box.dataset.done) return;
        box.dataset.done = "1";
        const correct = oi === t.answer;
        b.classList.add(correct ? "correct" : "wrong");
        if (!correct) box.querySelector(`.quiz-opt:nth-of-type(${t.answer + 1})`).classList.add("correct");
        const exp = document.createElement("p");
        exp.className = "quiz-explain";
        exp.textContent = (correct ? "✅ 答对了！" : "❌ 正确答案是 " + String.fromCharCode(65 + t.answer) + "。") + " " + t.explain;
        box.appendChild(exp);
        if (currentBody) {
          recordAnswer(currentBody, correct);
          renderReport();
        }
      });
      box.appendChild(b);
    });
    els.quiz.appendChild(box);
  });
  els.quiz.classList.remove("hidden");
}

async function runQuiz() {
  if (!currentBody) return;
  const seq = ++quizSeq;
  const lang = currentLang();
  const en = lang === "en";
  els.output.classList.add("hidden");
  els.quiz.classList.remove("hidden");
  els.quiz.innerHTML = en
    ? `<span class="ai-status">⭐ The AI is writing questions…</span>`
    : `<span class="ai-status">⭐ AI 正在出题…</span>`;
  setBusy(true);
  try {
    const res = await aiQuiz(currentBody, {
      lang,
      onChannel: (name) => {
        if (seq === quizSeq) {
          els.quiz.innerHTML = en
            ? `<span class="ai-status">⭐ Writing questions via ${escapeHtml(name)}…</span>`
            : `<span class="ai-status">⭐ 正在通过 ${escapeHtml(name)} 出题…</span>`;
        }
      },
      onRetry: (name, n, rateLimited) => {
        if (seq === quizSeq) {
          els.quiz.innerHTML = rateLimited
            ? en
              ? `<span class="ai-status">⏳ Free channel rate-limited (1 reply per IP per 45s) — waiting before retry…</span>`
              : `<span class="ai-status">⏳ 免费通道限流中（每 IP 每 45 秒 1 次），正在等待后重试…</span>`
            : `<span class="ai-status">🛰 ${escapeHtml(name)} 信号不稳，第 ${n} 次重试…</span>`;
        }
      },
    });
    if (seq !== quizSeq) return;
    const tag =
      res.source === "offline"
        ? `<div class="ai-tag ai-tag-offline">📚 站内题库 · 离线兜底</div>`
        : res.cached || res.source === "cache"
        ? `<div class="ai-tag ai-tag-ai">💾 本地缓存 · 10 分钟内复用</div>`
        : `<div class="ai-tag ai-tag-ai">🤖 ${escapeHtml(res.source)} 出题</div>`;
    els.quiz.innerHTML = tag;
    renderQuiz(res.items);
    if (res.source === "offline") {
      const note = document.createElement("p");
      note.className = "ai-note";
      note.textContent = en
        ? "The online AI channel was unreachable, so the app fell back to its in-repo question bank (same real astronomy data as the app)."
        : "在线 AI 通道暂时不可达，已自动切换到站内题库（题目同样基于本项目的真实天文数据）。";
      els.quiz.appendChild(note);
    }
  } catch (e) {
    if (seq !== quizSeq) return;
    els.quiz.innerHTML =
      `<p class="ai-status ai-error">⭐ AI 出题失败（${e.name === "AbortError" ? "响应超时" : "服务繁忙"}），已自动重试并切换通道仍失败。</p>` +
      `<button id="ai-retry-q">🔁 重试</button>`;
    $("ai-retry-q").addEventListener("click", runQuiz);
  } finally {
    if (seq === quizSeq) setBusy(false);
  }
}

// ---- 课堂学习报告 ----
function renderReport() {
  if (!els.report) return;
  const r = getReport();
  const pct = r.quizzes ? Math.round(r.accuracy * 100) + "%" : "—";
  let html = `<div class="ai-tag">📊 本机学习报告</div>`;
  html += `<div class="report-grid">
    <div><b>${r.bodiesExplored}</b><span>已探索天体</span></div>
    <div><b>${r.explained}</b><span>AI 讲解次数</span></div>
    <div><b>${r.quizzes}</b><span>答题数</span></div>
    <div><b>${pct}</b><span>正确率</span></div>
  </div>`;
  if (r.weak.length) {
    html += `<p class="report-weak">需要再讲一遍：${r.weak.map((b) => escapeHtml(b.name)).join("、")}</p>`;
  } else if (r.quizzes) {
    html += `<p class="report-perfect">🌟 本次答题全部正确</p>`;
  } else {
    html += `<p class="ai-note">完成一次 AI 小测后，这里会生成可复制给老师的学习报告。</p>`;
  }
  html += `<div class="report-actions">
    <button id="report-copy">📋 复制报告</button>
    <button id="report-clear">🗑 清空记录</button>
  </div>
  <p class="ai-note">记录只保存在这台设备上，不上传、不联网。</p>`;
  els.report.innerHTML = html;
  els.report.classList.remove("hidden");
  $("report-copy").addEventListener("click", async () => {
    const btn = $("report-copy");
    try {
      await navigator.clipboard.writeText(reportText());
      btn.textContent = "✅ 已复制";
    } catch (e) {
      btn.textContent = "复制失败，请手动选择";
    }
    setTimeout(() => (btn.textContent = "📋 复制报告"), 1800);
  });
  $("report-clear").addEventListener("click", () => {
    clearReport();
    renderReport();
  });
}

// ---- 模型通道设置（可选）----
function initChannelSettings() {
  if (!els.channel) return;
  const cfg = getOpenRouterConfig();
  if (els.orKey) els.orKey.value = cfg.key;
  if (els.orModel) els.orModel.value = cfg.model;
  const status = () => {
    const c = getOpenRouterConfig();
    if (els.orStatus) {
      els.orStatus.textContent = c.key
        ? `已启用备用通道：OpenRouter（${c.model}）`
        : "当前仅使用 Pollinations 免费通道；填入 OpenRouter key 可启用第二通道（key 只存本机）";
    }
  };
  status();
  if (els.orSave) {
    els.orSave.addEventListener("click", () => {
      saveOpenRouterConfig(els.orKey ? els.orKey.value : "", els.orModel ? els.orModel.value : "");
      status();
    });
  }
}

els.explainBtn.addEventListener("click", runExplain);
els.quizBtn.addEventListener("click", runQuiz);
if (els.reportBtn) {
  els.reportBtn.addEventListener("click", () => {
    if (els.report.classList.contains("hidden")) {
      renderReport();
    } else {
      els.report.classList.add("hidden");
    }
  });
}
document.addEventListener("body-selected", (e) => {
  currentBody = e.detail;
  resetAI();
});
document.addEventListener("info-closed", () => {
  currentBody = null;
  resetAI();
});

// ---------- AI 导览解说（渐进增强）----------
// main.js 在切换到某一站时派发 "tour-narration"，这里用与信息卡相同的模型通道
// 生成一段适龄讲解，回填到字幕条。失败/限流时 aiExplain 会自动降级到站内知识库，
// 因此这条路径**永远有内容**，导览节奏也不会被 AI 延迟拖住。
document.addEventListener("tour-narration", async (e) => {
  const { body, onText } = e.detail || {};
  if (!body || typeof onText !== "function") return;
  const lang = currentLang();
  const levelKey = els.level ? els.level.value : "primary";
  try {
    const res = await aiExplain(body, levelKey, { lang });
    if (!res || !res.text) return;
    const name = lang === "en" ? body.enName : body.name;
    onText(`${name}。${res.text}`, res.source);
  } catch (err) {
    // 导览解说失败：保持站内文案，不打扰用户
  }
});

initChannelSettings();
