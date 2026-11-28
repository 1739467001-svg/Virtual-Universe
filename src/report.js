// ---------- 课堂学习报告（本地记录，不上传）----------
// 用途：让"看 → 听 → 测"的学习闭环留下可追溯的痕迹。
//   - 教师讲完一节课，能看到哪些天体讲过、学生答对多少、哪些是薄弱点（错题回顾）；
//   - 数据只写在本机 localStorage，不联网、不上传、无账号，符合少儿隐私要求。
//   - 记录 + 报告均为本活动期间（2026-11-28）新增功能。

const STORE_KEY = "solarTales.learning";

function emptyState() {
  return { bodies: {}, quizzes: 0, correct: 0, explained: 0, updatedAt: 0 };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return emptyState();
    const s = JSON.parse(raw);
    return {
      bodies: s.bodies && typeof s.bodies === "object" ? s.bodies : {},
      quizzes: Number(s.quizzes) || 0,
      correct: Number(s.correct) || 0,
      explained: Number(s.explained) || 0,
      updatedAt: Number(s.updatedAt) || 0,
    };
  } catch (e) {
    return emptyState();
  }
}

function save(state) {
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    /* 隐私模式或存储不可用时静默降级：不影响主功能 */
  }
  return state;
}

function keyOf(body) {
  return String(body?.enName || body?.name || "unknown");
}

/** 记录一次 AI 讲解 */
export function markExplained(body) {
  const s = load();
  const k = keyOf(body);
  const b = s.bodies[k] || { name: body?.name || k, en: k, seen: 0, correct: 0, wrong: 0 };
  b.seen = (b.seen || 0) + 1;
  s.bodies[k] = b;
  s.explained = (s.explained || 0) + 1;
  return save(s);
}

/** 记录一次答题结果 */
export function recordAnswer(body, isCorrect) {
  const s = load();
  const k = keyOf(body);
  const b = s.bodies[k] || { name: body?.name || k, en: k, seen: 0, correct: 0, wrong: 0 };
  if (isCorrect) {
    b.correct = (b.correct || 0) + 1;
    s.correct = (s.correct || 0) + 1;
  } else {
    b.wrong = (b.wrong || 0) + 1;
  }
  s.quizzes = (s.quizzes || 0) + 1;
  s.bodies[k] = b;
  return save(s);
}

/** 汇总学习报告 */
export function getReport() {
  const s = load();
  const bodies = Object.values(s.bodies);
  const answered = bodies.filter((b) => (b.correct || 0) + (b.wrong || 0) > 0);
  const weak = answered
    .map((b) => ({
      ...b,
      total: (b.correct || 0) + (b.wrong || 0),
      rate: (b.correct || 0) / ((b.correct || 0) + (b.wrong || 0)),
    }))
    .filter((b) => b.rate < 1)
    .sort((a, b) => a.rate - b.rate);
  return {
    bodiesExplored: bodies.length,
    explained: s.explained || 0,
    quizzes: s.quizzes || 0,
    correct: s.correct || 0,
    accuracy: s.quizzes ? s.correct / s.quizzes : 0,
    weak,
    updatedAt: s.updatedAt || 0,
  };
}

/** 生成可复制给老师/家长的文本报告 */
export function reportText() {
  const r = getReport();
  const lines = [];
  lines.push("🌌 太阳系漫游 · 学习报告");
  lines.push(`已探索天体：${r.bodiesExplored} 个 ｜ AI 讲解 ${r.explained} 次 ｜ 答题 ${r.quizzes} 道`);
  lines.push(`总正确率：${r.quizzes ? Math.round(r.accuracy * 100) + "%" : "暂无答题"}`);
  if (r.weak.length) {
    lines.push("需要再讲一遍的天体：");
    r.weak.forEach((b) => {
      lines.push(`  · ${b.name}：${b.correct}/${b.total} 正确（${Math.round(b.rate * 100)}%）`);
    });
  } else if (r.quizzes) {
    lines.push("太棒了：所有答题全部正确 🌟");
  }
  return lines.join("\n");
}

/** 清空本地学习记录 */
export function clearReport() {
  return save(emptyState());
}
