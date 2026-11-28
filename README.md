# 🌌 SolarTales — VR Solar System × AI Space Classroom

**A kid-sized tour of the solar system where an AI explains each planet at the child's own reading level — and then quizzes them on it.**

[![Live on GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-2ea44f?style=flat-square)](https://1739467001-svg.github.io/Virtual-Universe/)
[![Live on Vercel](https://img.shields.io/badge/Live-Vercel-000000?style=flat-square)](https://virtual-universe-eight.vercel.app)
[![Repo](https://img.shields.io/badge/Repo-GitHub-181717?style=flat-square)](https://github.com/1739467001-svg/Virtual-Universe)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![CI](https://img.shields.io/badge/CI-Playwright%20E2E-success-21a366?style=flat-square)](https://github.com/1739467001-svg/Virtual-Universe/actions)

> **Live app:** https://1739467001-svg.github.io/Virtual-Universe/ (also on Vercel: https://virtual-universe-eight.vercel.app)
> **No install, no build step, no sign-up, no API key.** Open the link and fly.

![SolarTales AI explainer](screenshots/01-ai-explainer.png)

---

## 🎯 What is it?

A 3D, VR-ready solar system built as a **real teaching tool** for an after-school AI & science class for kids aged 7–13 — and upgraded during the *Global AI Builder's Challenge* with an **AI space explainer** and an **AI quiz**.

Pick any planet → the info card shows its **real ephemeris for today** (actual distance to the Sun right now) → ask the AI for an explanation at **toddler / primary / teen** level → take a **3-question quiz** that is graded instantly with a one-line explanation → the class gets a **learning report** the teacher can copy and share.

> **See → Listen → Test**, all inside one card. That is the whole product.

---

## ✨ Highlights

| | Feature |
|---|---|
| 🌍 **Real solar system** | Sun + 8 planets + 2 dwarf planets, real textures, real axial tilts, orbital motion, 1500-asteroid belt, comets, meteor showers, 6000-star sky |
| 🛰️ **Real ephemeris** | One click aligns every body to its **actual position today** (JPL approximate Keplerian elements); the card shows live distance to Sun/Earth in AU |
| 🤖 **AI age-adapted explainer** | One click → explanation written for 5-6 / 8-12 / 13-18 year olds. **Grounded in the app's own astronomy data**, so the numbers are never invented |
| ⭐ **AI quiz** | 3 auto-generated single-choice questions per planet, instant grading (green ✅ / red ❌ + correct answer + explanation) |
| 📚 **Offline knowledge base** | If the AI channel is unreachable, the app degrades to a **curated in-repo knowledge base** (11 bodies × 3 levels + 33 questions) — **the explainer never goes blank** |
| 📊 **Classroom learning report** | Every explanation and answer is recorded **on the device only**; teacher gets explored-bodies count, accuracy, weak topics, one-click copy |
| 📽 **Projection mode** | One click turns the current body into a full-screen, large-type card for classroom projectors — control panel and radar fade away so the screen shows nothing but the lesson. `ESC` to exit |
| 🎬 **Guided tour + narration** | Auto-tour flies to every planet and reads it aloud (Web Speech, Chinese voice, interruptible) |
| 🚀 **Free flight + dashboard** | First-person spaceship mode (WASD/QE, Shift boost), speed/position HUD, mini-map radar, auto-deceleration near planets |
| 🌐 **Real-time multi-planet view** | Simultaneous inner-planet view + orbital trails + real-time distance readout |
| 🥽 **WebXR** | `Enter VR` on WebXR-capable headsets |
| 📱 **Responsive** | Desktop / tablet / phone layouts, covered by automated CI |

---

## 📸 Screenshots

| AI explainer (primary level) | AI quiz + classroom report |
|---|---|
| ![AI explainer](screenshots/01-ai-explainer.png) | ![Quiz](screenshots/02-ai-quiz-and-report.png) |

| Offline fallback (honest labeling) | Teen level (Pluto) |
|---|---|
| ![Offline](screenshots/03-offline-fallback.png) | ![Teen](screenshots/04-pluto-teen-level.png) |

| Responsive on phones | Toddler level |
|---|---|
| ![Mobile](screenshots/06-mobile-responsive.png) | ![Toddler](screenshots/05-kid-level.png) |

**Projection mode** — the same card, sized for a classroom projector:

![Projection mode](screenshots/07-projection-mode.png)

---

## 🚀 Run it locally

No build, no `npm install`, no bundler. Three.js is vendored in `vendor/`.

```bash
git clone https://github.com/1739467001-svg/Virtual-Universe.git
cd Virtual-Universe
python3 -m http.server 8000     # or: npx serve .
```

Open <http://localhost:8000>.

> **Why a server?** The app uses ES modules + an import map, so `file://` is blocked by the browser's cross-origin policy. Any static server works.
>
> **Requirements:** a modern browser (Chrome / Edge / Firefox / Safari). **Only the AI features need internet** — the solar system, tour, ephemeris and info cards work fully offline.

---

## 🤖 The AI part (and why it's trustworthy)

### Channel chain — the feature degrades, it doesn't die

```
① Pollinations.ai   (default, free, key-free, browser-direct, CORS open)
        │  timeout 45s · 503/429 → exponential backoff retry ×2 (2.5s → 5s)
        ▼
② OpenRouter        (optional second channel, enabled if the user supplies their own key —
        │             the key is stored in localStorage only, never in the repo)
        ▼
③ In-repo knowledge base  (always available: 11 bodies × 3 levels + 33 questions)
```

**Honest labeling:** content produced by channel ①/② is tagged `🤖 <model> 生成`; fallback content is tagged `📚 站内知识库 · 离线兜底` with an explicit note. **Fallback output is never presented as live AI output.**

### The free tier's real limit — and the design that answers it

While evaluating, I measured the free tier's hard constraint: **one reply per IP per 45 seconds**; exceeding it returns `402` / `503`. That is exactly the situation a reviewer triggers by clicking through several planets. Three design decisions answer it:

| Measure | Effect |
|---|---|
| **Result cache** (`localStorage`, 10-minute TTL, keyed by body + level) | Re-opening the same planet costs no quota and returns instantly — labelled `💾 本地缓存` |
| **Rate-limit-aware backoff** (8 s → 20 s → 40 s, vs 2.5 s → 5 s for ordinary errors) | Waits out the limit window instead of hammering the endpoint |
| **Visible rate-limit state** | The UI says `⏳ 免费通道限流中（每 IP 每 45 秒 1 次）…` so the user knows what is happening |

An optional OpenRouter key removes the constraint entirely for anyone who has one.

### Anti-hallucination by construction

The prompt **injects the app's own facts** (`src/data.js` — description + real parameters) and instructs the model to use *only* those. Verified in practice: the Mars explanation returned *1.52 AU / 687 days / 25.2° / 2 moons / Olympus Mons* — every number matches the in-app data, none invented.

### Multi-provider, key-free by default

The public repo contains **no API key, no password, no secret** (and must stay that way for this competition). The default channel needs no key at all; an optional second channel is enabled locally by the user if they want a stronger model.

Full disclosure, model selection rationale, quality assessment and human-verification records: **[docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md)**.

---

## 📊 Classroom learning report

Every AI explanation and every answered question is recorded **in `localStorage` on the device** — no account, no server, no upload. The teacher opens the report to see:

- how many bodies were explored, how many explanations were generated, total questions answered, overall accuracy
- which bodies the student keeps getting wrong (`需要再讲一遍`)
- one-click **copy** of a plain-text report, and a **clear** button for the next class

This is the part that turns a cool demo into a tool a teacher can actually use.

---

## 🧪 Evaluation

Full report with per-case expected/actual/evidence: **[docs/EVALUATION.md](docs/EVALUATION.md)**

| # | Case | Type | Result |
|---|---|---|---|
| R2-1 | Mars · primary level explainer (live channel) | normal | ✅ |
| R2-2 | Mars · AI quiz + instant grading | normal | ✅ |
| R2-3 | Same body, switch level (primary → toddler) | repeat | ✅ |
| R2-4 | Pluto · toddler level (edge body) | hard | ✅ |
| R2-5 | Pluto · teen level (rigor + data accuracy) | hard | ✅ |
| R2-6 | All online channels fail → in-repo fallback | failure path | ✅ |
| R2-7 | Timeout → backoff retry → channel switch | failure path | ✅ |
| R2-8 | Learning report record / accuracy / copy / clear | feature | ✅ |
| R2-9 | CI E2E across desktop / tablet / phone | regression | ✅ |
| R2-10 | Info-card vs. radar overlap defect | layout | ✅ fixed & re-verified |

**Two real defects were found and fixed during the hackathon** (unescaped AI output → `innerHTML`; radar HUD overlapping the info card). Both are documented in the evaluation report with before/after evidence.

---

## 🏗 Architecture

```
index.html            markup + import map
src/
  main.js             scene, camera, fly mode, tour, ephemeris, info card   (1340 lines)
  ai.js               AI channel chain: retry / backoff / fallback routing
  ai-ui.js            explainer + quiz UI, source labeling, report wiring
  knowledge.js        in-repo offline knowledge base (11 bodies × 3 levels, 33 questions)
  report.js           local-only learning records (localStorage)
  data.js             real astronomical parameters for every body
  ephemeris.js        JPL approximate Keplerian propagation → real positions today
  textures.js         procedural + real texture loading with graceful fallback
  music.js            procedural ambient space soundtrack
  style.css           all styling
vendor/three/         Three.js (vendored → offline-capable, no CDN dependency)
tests/                Playwright smoke tests (desktop / tablet / phone)
.github/workflows/    E2E CI on every push + GitHub Pages deploy
docs/                 evaluation, AI disclosure, architecture, privacy
```

More detail: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**

---

## 🔒 Privacy & safety

- **No accounts, no tracking, no analytics, no telemetry.** The app never asks for a name, an email, or any personal data.
- The learning report lives in `localStorage` on the device and can be wiped with one button.
- AI requests contain **only the planet's public astronomical data** already displayed on screen — no child data, no identifiers.
- AI responses are HTML-escaped before insertion.
- The repository contains **no keys or secrets**; the optional user-supplied OpenRouter key never leaves the browser.

Details: **[docs/PRIVACY.md](docs/PRIVACY.md)**

---

## 🌐 Third-party services & dependencies

| Dependency | Purpose | License / terms |
|---|---|---|
| Three.js (vendored in `vendor/three/`) | 3D rendering | MIT |
| Pollinations.ai | Text generation (free anonymous tier, optional) | Free public endpoint, no key |
| OpenRouter | Optional second AI channel | User-supplied key, user's own account |
| NASA / JPL public ephemeris | Real orbital positions | Public domain data |
| Planet textures | Bundled in `assets/textures/` | Educational use |

No other network calls are made. The app works offline apart from the AI features.

---

## 🏅 How this maps to the judging criteria

| Criterion | Where this project answers it |
|---|---|
| **Problem Value & Practicality** | A real classroom tool for 7–13 year-olds, used in an actual after-school AI/science class; age-matched explanation is the core gap it fills; the learning report closes the loop for teachers |
| **AI Integration & Development** | AI does two genuine jobs (explanation + quiz), with model-selection rationale, prompt-level grounding against hallucination, multi-provider failover, quality assessment and human verification — see [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md) |
| **Functionality & Reliability** | 10-case evaluation report with expected/actual/evidence, automated 3-device CI, and an honest failure path that degrades instead of breaking |
| **Design & UX** | One card holds see → listen → test; emoji level buttons a preschooler can tap; instant color feedback; content-first layering fixes; responsive down to phones |

---

## 📄 Docs

| File | Contents |
|---|---|
| [docs/EVALUATION.md](docs/EVALUATION.md) | Test cases, expected/actual/evidence, CI status, known limitations |
| [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md) | AI in the product + AI during development, model choice, human verification |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Module map, data flow, design decisions |
| [docs/PRIVACY.md](docs/PRIVACY.md) | Data handling, no-tracking statement, child-safety notes |
| [docs/开发历程.md](docs/开发历程.md) | Development timeline (Chinese) |

---

## 🧑 Author

**Chen Junye (陈俊烨)** — solo. Teaches AI & science classes for kids aged 7–13 in Liangzhu, Hangzhou; this project started as a classroom tool and became a hackathon entry.

---

## 📜 License

MIT — see [LICENSE](LICENSE). Astronomy data from NASA/JPL (public domain).

---

## 中文说明

这是一个给 7–13 岁孩子用的 3D 太阳系漫游工具，本次黑客松期间新增了 **AI 星际讲解员**（幼儿/小学/中学三档适龄讲解）与 **AI 星际小测**（AI 出题、即时判分），并配 **课堂学习报告**（仅存本机，可一键复制给老师）。

- **在线体验**：https://1739467001-svg.github.io/Virtual-Universe/ （无需安装、无需注册、无需 API key）
- **本地运行**：`git clone` 后在仓库根目录执行 `python3 -m http.server 8000`，浏览器打开 `http://localhost:8000`
- **AI 通道**：默认 Pollinations.ai 免费匿名通道（免 key）；失败时自动退避重试 → 切换通道 → 降级到仓库内置的**站内知识库**（11 个天体 × 3 档讲解 + 33 道题，内容全部来自站内真实天文数据）。兜底内容会被明确标注，不会伪装成 AI 实时输出。
- **AI 披露**：见 [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md)｜**评测报告**：见 [docs/EVALUATION.md](docs/EVALUATION.md)
