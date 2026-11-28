# Architecture

> A static, zero-build web app. Every request it makes is either local (assets) or one explicit, documented AI call.

---

## 1. Module map

| Module | Responsibility | Depends on |
|---|---|---|
| `index.html` | Markup, import map, UI skeleton | — |
| `src/main.js` | Three.js scene, camera, fly mode, guided tour, ephemeris wiring, info card, HUD/radar | `data.js`, `ephemeris.js`, `textures.js`, `music.js` |
| `src/data.js` | Real astronomical parameters for Sun, 8 planets, 2 dwarf planets | — |
| `src/ephemeris.js` | JPL approximate Keplerian elements → heliocentric position for "now" | — |
| `src/textures.js` | Real texture loading + procedural fallback (Canvas) when a texture fails | — |
| `src/music.js` | Procedural ambient soundtrack (Web Audio, no audio files) | — |
| `src/ai.js` | **AI channel chain**: prompt building, retry/backoff, provider routing, offline fallback | `knowledge.js` |
| `src/ai-ui.js` | Explainer & quiz UI, source labeling, report wiring, optional channel settings | `ai.js`, `report.js` |
| `src/knowledge.js` | **In-repo offline knowledge base**: 11 bodies × 3 levels + 33 graded questions | `data.js` (facts) |
| `src/report.js` | Local-only learning records (localStorage), report text export | — |
| `src/style.css` | All styling (glass panels, responsive breakpoints) | — |

**Event flow between modules** — `main.js` stays unaware of AI and report logic:

```
main.js  ──dispatch("body-selected", body)──▶  ai-ui.js  ──▶  ai.js  ──▶  provider / knowledge.js
                                                                                    │
main.js  ◀──(info-closed)────────────────────  ai-ui.js  ◀── result {text|source} ──┘

ai-ui.js  ──▶  report.js  (localStorage only)
```

`main.js` never imports AI code; the AI module never touches the scene. This is why the AI layer can fail completely without taking the solar system down with it.

---

## 2. AI request flow

```
User clicks ✨讲解
      │
      ▼
ai-ui.js  →  ai.js.aiExplain(body, level)
      │
      ├─ build prompt: level tone + injected facts (data.js desc/stats)
      │
      ├─ channel 1: Pollinations.ai
      │     └─ fail? 503/429/timeout → backoff 2.5s → 5s → retry (max 2)
      │           still failing → next channel
      ├─ channel 2: OpenRouter (only if the user stored a key locally)
      │           still failing → next channel
      └─ channel 3: knowledge.js offline fallback
                 └─ returns { text, source: "offline" }
      │
      ▼
ai-ui.js renders with source tag:
   "🤖 Pollinations.ai 生成"  |  "📚 站内知识库 · 离线兜底"
```

Same chain for the quiz, with an extra guard: the model's JSON is parsed defensively (regex extraction → structural filtering → fallback to the in-repo question bank).

**Timeouts:** 45 s per attempt. **Retries:** 2 per channel with exponential backoff.

---

## 3. Key design decisions

| Decision | Rationale |
|---|---|
| **Three.js vendored, not CDN** | The app must work in a classroom with a flaky connection — and a CDN outage must not break the demo. |
| **No build step** | Reviewers can clone and run in one command; nothing to install, nothing to break. |
| **AI in a separate module with an event-based interface** | The scene can never be broken by the AI layer; failures degrade instead of cascading. |
| **Facts injected into the prompt** | The cheapest and most effective anti-hallucination lever for a factual educational tool. |
| **In-repo offline knowledge base** | Guarantees the explainer/quiz never renders empty — the single highest-risk failure mode for a judge who opens the app on a train. |
| **Fallback content labeled differently** | Honesty is a scoring criterion; mislabeling would be a trust violation. |
| **Learning records in `localStorage` only** | No backend, no accounts, no child data leaving the device. |
| **Info card above the radar HUD** | Content-first layering: the radar is ambient, the card is the task. |

---

## 4. Performance

- Pixel ratio adapts at runtime (`updateAdaptive`): drops toward 1.0 when FPS < 45, restores when FPS > 58.
- Bloom (UnrealBloomPass) is the main cost; it is skipped on coarse-pointer (mobile) devices.
- Asteroid belt is a single `Points` cloud (1500 objects, one draw call); comets/meteors are pooled sprites.
- Textures load asynchronously with a procedural Canvas fallback, so a missing asset degrades in style, never in function.

---

## 5. Testing

- `tests/smoke.spec.js` — Playwright smoke test across desktop / tablet / phone viewports.
- `.github/workflows/e2e.yml` — runs the suite on every push and PR, uploads the report and screenshots as artifacts (14-day retention).
- Manual functional matrix: see [`docs/EVALUATION.md`](EVALUATION.md).
