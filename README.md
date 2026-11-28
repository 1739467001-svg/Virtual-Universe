# 🌌 SolarTales — VR Solar System × AI Space Classroom

**A kid-sized tour of the solar system where an AI explains each planet at the child's own reading level — and then quizzes them on it.**

[![Live on GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-2ea44f?style=flat-square)](https://1739467001-svg.github.io/Virtual-Universe/)
[![Live on Vercel](https://img.shields.io/badge/Live-Vercel-000000?style=flat-square)](https://virtual-universe-eight.vercel.app)
[![Repo](https://img.shields.io/badge/Repo-GitHub-181717?style=flat-square)](https://github.com/1739467001-svg/Virtual-Universe)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![CI](https://img.shields.io/badge/CI-Playwright%20E2E-success-21a366?style=flat-square)](https://github.com/1739467001-svg/Virtual-Universe/actions)
[![Devpost](https://img.shields.io/badge/Devpost-Submission-003695?style=flat-square)](https://devpost.com/software/solartales-vr-solar-system-x-ai-space-classroom)
[![Demo video](https://img.shields.io/badge/Demo%20Video-2%3A05-FF0000?style=flat-square)](https://www.youtube.com/watch?v=wepX1Q30xes)

> **Devpost submission:** https://devpost.com/software/solartales-vr-solar-system-x-ai-space-classroom
> **Demo video (2:05):** https://www.youtube.com/watch?v=wepX1Q30xes
> **Live app:** https://1739467001-svg.github.io/Virtual-Universe/ (also on Vercel: https://virtual-universe-eight.vercel.app)
> **Project page (submission landing):** https://1739467001-svg.github.io/Virtual-Universe/landing/
> **No install, no build step, no sign-up, no API key.** Open the link and fly.

### ⏱ Reviewer, 30 seconds

**What it is:** a 3D solar system a 7–13 year-old can actually learn from — pick a planet, get an explanation **written at their own reading level** by an LLM, then take a 3-question quiz that is graded instantly, then the teacher gets a learning report.

**Why you should believe the AI part:**

| | |
|---|---|
| **47 / 47** | every numeric claim the AI produced is traceable to the app's own astronomy data — verified by a reproducible script *and* hand review. **Zero hallucinations** ([report](docs/AI-QUALITY-REPORT.md)) |
| **Never blank** | 3-level channel chain + an in-repo knowledge base: if the model is unreachable the explainer and the quiz still deliver — **and say so honestly** |
| **19 test cases** | each with expected / actual / evidence, including two deliberate failure paths ([report](docs/EVALUATION.md)) |
| **5 real bugs fixed** | found by me during the hackathon — including one that silently stopped the whole app from running, now blocked in CI |

**Where to look:** [Live app](https://1739467001-svg.github.io/Virtual-Universe/) · [Evaluation](docs/EVALUATION.md) · [AI disclosure](docs/AI-DISCLOSURE.md) · [Classroom use](docs/CLASSROOM-NOTES.md)

![SolarTales AI explainer](screenshots/01-ai-explainer.png)

### 🎬 30-second product tour (real build, recorded from the live app)

<p>
  <img src="assets/demo/solar-tales-demo.gif" alt="SolarTales demo: pick a planet, get an AI explanation, take an AI quiz, get a classroom report" width="520">
</p>

<sub>Real recording of the deployed app — click a planet → AI explainer → AI quiz → instant grading → classroom report.
Prefer a video file? <a href="assets/demo/solar-tales-demo.mp4">solar-tales-demo.mp4</a> (321 KB, sharper).</sub>

---

## 🎯 What is it?

A 3D, VR-ready solar system built as a **real teaching tool** for an after-school AI & science class for kids aged 7–13 — and upgraded during the *Global AI Builder's Challenge* with an **AI space explainer** and an **AI quiz**.

Pick any planet → the info card shows its **real ephemeris for today** (actual distance to the Sun right now) → ask the AI for an explanation at **toddler / primary / teen** level → take a **3-question quiz** that is graded instantly with a one-line explanation → the class gets a **learning report** the teacher can copy and share.

> **See → Listen → Test**, all inside one card. That is the whole product.

**It is built for a real classroom, not a demo.** In an after-school AI & science class for 7–13 year-olds, three concrete constraints drove the design: the class is **mixed-age** (so the explanation is age-selectable), the teacher's laptop is **projected** (so there is a large-type projection mode), and the classroom **Wi-Fi is unreliable** (so the AI degrades to an in-repo knowledge base instead of going blank). The full account, including the known classroom limits, is in **[docs/CLASSROOM-NOTES.md](docs/CLASSROOM-NOTES.md)**.

---

## ✨ Highlights

| | Feature |
|---|---|
| 🌍 **Real solar system** | Sun + 8 planets + 2 dwarf planets, real textures, real axial tilts, orbital motion, 1500-asteroid belt, comets, meteor showers, 6000-star sky |
| 🛰️ **Real ephemeris** | One click aligns every body to its **actual position today** (JPL approximate Keplerian elements); the card shows live distance to Sun/Earth in AU |
| 🤖 **AI age-adapted explainer** | One click → explanation written for 5-6 / 8-12 / 13-18 year olds. **Grounded in the app's own astronomy data**, so the numbers are never invented |
| 🌍 **Chinese + English** | The whole AI layer — prompt, response, fallback text — runs in both languages, so the tool works in a Chinese classroom *and* for an international reviewer |
| 📊 **Quantified AI quality check** | A reproducible script verifies every number the model produces against the app's own data: **47/47 numeric claims traceable to in-app facts** ([report](docs/AI-QUALITY-REPORT.md)) |
| ⭐ **AI quiz** | 3 auto-generated single-choice questions per planet, instant grading (green ✅ / red ❌ + correct answer + explanation) |
| 📚 **Offline knowledge base** | If the AI channel is unreachable, the app degrades to a **curated in-repo knowledge base** (11 bodies × 3 levels + 33 questions) — **the explainer never goes blank** |
| 📊 **Classroom learning report** | Every explanation and answer is recorded **on the device only**; teacher gets explored-bodies count, accuracy, weak topics, one-click copy |
| 📽 **Projection mode** | One click turns the current body into a full-screen, large-type card for classroom projectors — control panel and radar fade away so the screen shows nothing but the lesson. `ESC` to exit |
| 📱 **Installable (PWA)** | Add it to a tablet or phone home screen — works as an app in a classroom with an unstable Wi-Fi |
| 🧭 **First-run guidance** | A three-step card tells a first-time user exactly where to start; it never covers the controls and disappears once a planet is picked |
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

**Response and fallback text both follow the selected language.** The prompt, the model's answer, the loading states and the offline knowledge base are all bilingual — switching to `🌍 English` gives an English explanation *and* an English fallback, so a reviewer outside a Chinese classroom is never blocked by the language.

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
| R2-11 | Projection mode (classroom projector) | feature | ✅ |
| R2-12 | Cache reuse after a successful request | feature | ✅ |
| R2-13 | Stale-cache delivery to reviewers | release | ✅ fixed |
| R2-14 | English mode: live explainer + English fallback | i18n | ✅ |
| R2-15 | Module export mismatch breaking the whole app | release | ✅ caught & fixed |

**Five real defects were found and fixed during the hackathon**, each with before/after evidence in the evaluation report:

1. unescaped AI output written into `innerHTML`;
2. the radar HUD overlapping and hiding the AI explanation text;
3. the source label being wiped out when the quiz fell back;
4. **a module export-name mismatch that silently prevented the entire app from running** (ES module linking fails before any code executes) — now permanently guarded by `tools/check-module-exports.mjs` in CI;
5. **stale static assets served to reviewers** (the browser kept the old module set, so a published fix could appear not to work) — every asset now carries a version query, guarded by `tools/check-version-bump.mjs` in CI.

**Quantified AI output quality** ([docs/AI-QUALITY-REPORT.md](docs/AI-QUALITY-REPORT.md)): a reproducible script generates an explanation for all 11 bodies with the exact production prompt, extracts every numeric claim, and compares it against the app's own data — **44/47 match directly (93.6%), and the remaining 3 are verified by hand to be correct arithmetic derivations of in-app facts → 47/47 traceable, zero hallucinations.**

---

## 🏗 Architecture

```mermaid
graph TD
    U["👦 Student / 👩‍🏫 Teacher"] -->|"clicks a planet"| M["main.js<br/>scene · camera · tour · ephemeris"]
    M -->|"body-selected event"| A["ai-ui.js<br/>explainer · quiz UI"]
    A --> C{"AI channel chain"}
    C -->|"① default"| P["Pollinations.ai<br/>free · key-free"]
    C -->|"② optional"| O["OpenRouter<br/>user's own key"]
    C -->|"③ always available"| K["knowledge.js<br/>in-repo offline bank"]
    A --> R["report.js<br/>localStorage only<br/>accuracy · weak topics"]
    M --> E["ephemeris.js<br/>real positions today"]
    M --> T["textures.js<br/>real textures + fallback"]
    P -.->|"fails"| K
    O -.->|"fails"| K
    R -->|"copy for teacher"| U
    K -->|"degraded, honestly labelled"| A
```

```mermaid
sequenceDiagram
    participant S as Student
    participant UI as ai-ui.js
    participant AI as ai.js (channels)
    participant KB as knowledge.js
    S->>UI: click ✨讲解 (planet, level)
    UI->>AI: prompt with injected facts
    AI->>AI: cache hit? → return (no quota used)
    AI->>AI: try channel ① → 45s timeout · 503/402 → backoff retry
    AI->>AI: try channel ② (if key configured)
    alt all online channels failed
        AI->>KB: offline fallback
        KB-->>UI: curated text + 33 questions
        UI-->>S: "📚 站内知识库 · 离线兜底" (clearly labelled)
    else success
        AI-->>UI: text + source
        UI-->>S: "🤖 Pollinations.ai 生成"
    end
    S->>UI: answer a quiz question
    UI->>UI: record to localStorage report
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

**Data & asset provenance:** the astronomical parameters of every body (distance in AU, orbital period, axial tilt, moon counts, …) come from NASA's public astronomical data and JPL's approximate Keplerian elements; they are hard-coded in `src/data.js` and used for both the ephemeris and the AI grounding. The offline knowledge-base copy in `src/knowledge.js` was drafted with AI assistance and then **checked line by line against those in-app figures** (see `docs/AI-QUALITY-REPORT.md`).

No other network calls are made. The app works offline apart from the AI features.

---

## 🏅 How this maps to the judging criteria

| Criterion | Where this project answers it |
|---|---|
| **Problem Value & Practicality** | A real classroom tool for 7–13 year-olds, used in an actual after-school AI/science class; age-matched explanation is the core gap it fills; the learning report closes the loop for teachers |
| **AI Integration & Development** | AI does two genuine jobs (explanation + quiz), with model-selection rationale, prompt-level grounding against hallucination, multi-provider failover, quality assessment and human verification — see [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md) |
| **Functionality & Reliability** | 19-case evaluation report with expected/actual/evidence, automated 3-device CI, and an honest failure path that degrades instead of breaking |
| **Design & UX** | One card holds see → listen → test; emoji level buttons a preschooler can tap; instant color feedback; content-first layering fixes; responsive down to phones |

---

## 📄 Docs

| File | Contents |
|---|---|
| [docs/EVALUATION.md](docs/EVALUATION.md) | Test cases, expected/actual/evidence, CI status, known limitations |
| [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md) | AI in the product + AI during development, model choice, human verification |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Module map, data flow, design decisions |
| [docs/PRIVACY.md](docs/PRIVACY.md) | Data handling, no-tracking statement, child-safety notes |
| [docs/CLASSROOM-NOTES.md](docs/CLASSROOM-NOTES.md) | **Real classroom use** — the mixed-age class, the projector, the flaky Wi-Fi, and the three design decisions each one forced |
| [docs/开发历程.md](docs/开发历程.md) | Development timeline (Chinese) |
| [docs/ci-multi-device-testing.md](docs/ci-multi-device-testing.md) | How the 3-device Playwright regression is wired into CI |

---

## 🧑 Author

**Chen Junye (陈俊烨)** — solo.

- Graduate student, **School of Information & Electronic Engineering / AI, Zhejiang Gongshang University**; also builds industrial AI agents at the **Hangzhou Institute of Medical Research, Chinese Academy of Sciences**
- **Teaches AI games, AI programming, AI modelling and 3D printing to kids aged 7–13 in Liangzhu, Hangzhou** (Apr–Sep 2026) — this project started as a classroom tool, not as a demo
- **20+ AI hackathons in every role** — participant → volunteer → co-organiser → lead organiser → field lead → mentor → judge, with wins at the GDPS Astron hackathon (1st prize), Baidu Qianfan Agent Camp (best technical award) and SenseAudio Skills Challenge (2nd prize); also mentored teen teams to awards at the Shenzhen 微光 youth hackathon and the Hangzhou AGENT BUILDER HACKATHON

**Why this problem found me:** I spend every week in front of a mixed-age class (7 to 13) where one explanation cannot serve everyone, a projector makes small text unreadable, and the classroom Wi-Fi is never reliable. The age-adapted explainer, the projection mode and the offline fallback in this project are not features invented for a competition — they are the three things that classroom reality forced me to build.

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
