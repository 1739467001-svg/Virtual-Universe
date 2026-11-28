# Privacy & Safety

**Short version: this app has no accounts, no tracking, no analytics, and never asks for a child's name, email, or any personal information.**

---

## 1. Data collection

| Data | Collected? | Where it goes |
|---|---|---|
| Planet / star parameters | Static, hard-coded in `src/data.js` | Nowhere — ships with the app |
| User's current date & time | Read locally for the ephemeris | Nowhere — used to compute positions on-device |
| Camera & mouse input | In-memory only (flight mode, tour) | Nowhere |
| Learning report (bodies explored, questions answered, correct/incorrect) | Yes, **only on the device** | `localStorage` (`solarTales.learning`) — never uploaded |
| Optional OpenRouter API key | Only if the user pastes one | `localStorage` (`solarTales.openrouterKey`) — never uploaded, never committed |
| AI request payload | The selected body's **public astronomical facts** (description + parameters already on screen) | Sent to the AI provider the user is using |

**No personal data of any kind is transmitted.** The AI prompt contains only the astronomical data of the planet being discussed.

---

## 2. Third-party requests

The app makes exactly two kinds of network request:

1. **AI text generation** — to `text.pollinations.ai` (default) or `openrouter.ai` (optional, user-supplied key). The payload is the planet's public facts plus the age-level instruction.
2. **Its own assets** — loaded from the same origin it is served from. No third-party CDN, no analytics, no fonts from Google, no telemetry.

Everything else — the solar system, the guided tour, the ephemeris, the info cards, the learning report — works with the network switched off.

---

## 3. Children & classrooms

This project is designed for 7–13 year-olds, so the following was deliberate:

- **No sign-up, no nickname, no avatar, no leaderboard.** Nothing that identifies a child.
- **No social features, no messaging, no user-generated content.**
- **The report is local and clearable** — a teacher can wipe a shared classroom device in one click.
- **The report never leaves the device**, so it cannot be used to build a profile of a child.

---

## 4. Safety engineering

| Concern | Mitigation |
|---|---|
| Prompt injection / markup injection from AI output | AI text is HTML-escaped (`escapeHtml`) before being inserted into the DOM |
| Malicious model output breaking the layout | Escaping + the quiz parser structurally filters malformed questions |
| Secret leakage into a public repo | No key is ever committed; the optional key lives in `localStorage`; `.gitignore` covers local env files |
| Broken state after a failed request | The AI region degrades to fallback content or a retry button — the scene is untouched |

---

## 5. User controls

| Control | Where |
|---|---|
| Clear the learning report | 📊 报告 → 🗑 清空记录 |
| Remove a locally stored OpenRouter key | ⚙️ 模型通道 → 清空输入框 → 保存 |
| Stop the voice narration | Toggle 语音解说 in the control panel |

---

## 6. Contact

Questions about data handling: open an issue on the repository, or reach the author via the Devpost submission page.
