// ---------- AI 讲解员 & 星际小测 · UI 接线 ----------
// 监听 main.js 派发的 "body-selected" 事件；讲解/小测调用 src/ai.js 的模型通道。
// 失败路径（R5 证据）：超时/503 自动重试后仍失败 → 显示降级文案 + 重试按钮，主功能（漫游/信息卡）不受影响。

import { aiExplain, aiQuiz, AI_LEVELS } from "./ai.js";

const $ = (id) => document.getElementById(id);
const els = {
  output: $("ai-output"),
  quiz: $("ai-quiz"),
  explainBtn: $("ai-explain-btn"),
  quizBtn: $("ai-quiz-btn"),
  level: $("ai-level"),
};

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

// ---- 讲解 ----
async function runExplain() {
  if (!currentBody) return;
  const seq = ++explainSeq;
  const levelKey = els.level.value;
  const lv = AI_LEVELS[levelKey] || AI_LEVELS.primary;
  els.quiz.classList.add("hidden");
  els.quiz.innerHTML = "";
  els.output.classList.remove("hidden");
  els.output.classList.remove("ai-error");
  els.output.innerHTML = `<span class="ai-status">🛰 正在连接 AI 讲解员（${lv.label} 模式）…</span>`;
  setBusy(true);
  try {
    const text = await aiExplain(currentBody, levelKey, {
      onRetry: (n) => {
        if (seq === explainSeq) els.output.innerHTML = `<span class="ai-status">🛰 信号不稳，第 ${n} 次重试…</span>`;
      },
    });
    if (seq !== explainSeq) return; // 已切到其他天体，丢弃过期响应
    els.output.innerHTML = `<div class="ai-tag">${lv.label} 讲解</div><p>${escapeHtml(text)}</p>`;
  } catch (e) {
    if (seq !== explainSeq) return;
    els.output.classList.add("ai-error");
    els.output.innerHTML =
      `<div class="ai-tag">🛰 AI 信号暂不可达</div>` +
      `<p>${e.name === "AbortError" ? "响应超时" : "连接 AI 服务失败"}：已自动重试仍失败。漫游与信息卡功能不受影响，可稍后重试。</p>` +
      `<button id="ai-retry">🔁 重试</button>`;
    $("ai-retry").addEventListener("click", runExplain);
  } finally {
    if (seq === explainSeq) setBusy(false);
  }
}

// ---- 小测 ----
function renderQuiz(items) {
  els.quiz.innerHTML = "";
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
  els.output.classList.add("hidden");
  els.quiz.classList.remove("hidden");
  els.quiz.innerHTML = `<span class="ai-status">⭐ AI 正在出题…</span>`;
  setBusy(true);
  try {
    const items = await aiQuiz(currentBody, {
      onRetry: (n) => {
        if (seq === quizSeq) els.quiz.innerHTML = `<span class="ai-status">🛰 信号不稳，第 ${n} 次重试…</span>`;
      },
    });
    if (seq !== quizSeq) return;
    renderQuiz(items);
  } catch (e) {
    if (seq !== quizSeq) return;
    els.quiz.innerHTML =
      `<p class="ai-status ai-error">⭐ AI 出题失败（${e.name === "AbortError" ? "响应超时" : "服务繁忙"}），已自动重试仍失败。</p>` +
      `<button id="ai-retry-q">🔁 重试</button>`;
    $("ai-retry-q").addEventListener("click", runQuiz);
  } finally {
    if (seq === quizSeq) setBusy(false);
  }
}

els.explainBtn.addEventListener("click", runExplain);
els.quizBtn.addEventListener("click", runQuiz);
document.addEventListener("body-selected", (e) => {
  currentBody = e.detail;
  resetAI();
});
document.addEventListener("info-closed", () => {
  currentBody = null;
  resetAI();
});
