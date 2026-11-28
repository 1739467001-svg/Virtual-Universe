import { test, expect } from "@playwright/test";

// 与设备无关的噪声（不计为错误）：CI 软件渲染的 WebGL 性能告警、缺失的 favicon 等
const IGNORE = [/favicon/i, /SwiftShader/i, /Automatic fallback to software WebGL/i];
const isNoise = (t) => IGNORE.some((re) => re.test(t));

// 小屏/触屏默认折叠控制面板，交互前先展开
async function expandPanel(page) {
  const collapsed = await page.locator("#controls").evaluate((el) => el.classList.contains("collapsed"));
  if (collapsed) await page.locator("#panel-collapse").click();
}

// 速度子面板也可能默认折叠（移动端），需要时展开
async function expandSpeedPanel(page) {
  const hidden = await page.locator("#speed-panel").evaluate((el) => el.classList.contains("collapsed"));
  if (hidden) await page.locator("#speed-collapse").click();
}

test("加载无报错 + 关键交互 + 截图", async ({ page }, info) => {
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !isNoise(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => { if (!isNoise(e.message)) errors.push("pageerror: " + e.message); });

  await page.goto("/", { waitUntil: "load" });

  // 应用初始化完成的信号：加载遮罩被加上 .hidden
  await page.waitForSelector("#loading.hidden", { timeout: 30_000 });
  await page.waitForTimeout(2000); // 让场景渲染几帧，暴露运行时错误

  const touch = info.project.name !== "Desktop";

  // 设备相关断言：触屏设备应隐藏「自由飞行」（依赖键鼠，移动端不可用）
  await expect(
    page.locator("#fly-toggle"),
    `自由飞行按钮在 ${info.project.name} 应${touch ? "隐藏" : "显示"}`
  ).toBeVisible({ visible: !touch });

  // 导览：打开 → 字幕条出现 → 下一站 → 暂停（小屏先展开面板）
  await expandPanel(page);
  await page.locator("#tour-toggle").click();
  await expect(page.locator("#tour-bar")).toBeVisible();
  await expect(page.locator("#tour-subtitle")).not.toBeEmpty();
  await page.locator("#tour-next").click();
  await expect(page.locator("#tour-step")).toContainText("/ 9 站");
  await page.locator("#tour-pause").click();
  await expect(page.locator("#tour-pause")).toHaveText("▶");

  // 截图存档（按设备命名，附到测试报告）
  const shot = info.outputPath(`${info.project.name}.png`);
  await page.screenshot({ path: shot });
  await info.attach(`${info.project.name} 截图`, { path: shot, contentType: "image/png" });

  expect(errors, "控制台错误：\n" + errors.join("\n")).toEqual([]);
});

// 木星特写：用于人工/视觉核对大红斑「风暴之眼」与真实贴图是否对齐
test("木星特写截图", async ({ page }, info) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForSelector("#loading.hidden", { timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expandPanel(page);
  // 点击行星跳转里的「木星」按钮，飞抵并悬停
  await page.getByRole("button", { name: "木星", exact: true }).click();
  await page.waitForTimeout(3500); // 等飞抵动画(1.6s)+稳定
  const shot = info.outputPath(`Jupiter-${info.project.name}.png`);
  await page.screenshot({ path: shot });
  await info.attach(`Jupiter-${info.project.name}`, { path: shot, contentType: "image/png" });
});

// 偏好持久化：改速度档位后刷新，应保持
test("设置刷新后保持", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForSelector("#loading.hidden", { timeout: 30_000 });
  await expandPanel(page);
  await expandSpeedPanel(page);
  await page.locator('#speed-presets button[data-speed="20"]').click();
  await expect(page.locator("#speed-val")).toHaveText("20×");
  // 确认已写入 localStorage（区分"保存失败"与"读取失败"）
  const saved = await page.evaluate(() => localStorage.getItem("vu_prefs"));
  expect(saved || "", "localStorage 应已保存 speed=20").toContain('"speed":20');
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("#loading.hidden", { timeout: 30_000 });
  await expect(page.locator("#speed-val")).toHaveText("20×"); // 刷新后仍是 20×
});

// AI 降级链路（失败路径 R2-6）：把在线 AI 通道全部掐断，
// 断言讲解与小测自动降级到站内知识库/题库，且来源被诚实标注。
// 该用例完全确定性——不依赖任何在线服务，因此适合放进 CI。
test("AI 通道不可达时降级到站内知识库并诚实标注", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForSelector("#loading.hidden", { timeout: 30_000 });
  await expandPanel(page);

  // 拦截所有在线 AI 通道，模拟服务不可达
  await page.route("**text.pollinations.ai/**", (route) => route.abort());
  await page.route("**openrouter.ai/**", (route) => route.abort());

  await page.getByRole("button", { name: "火星", exact: true }).click();
  await page.waitForTimeout(3000); // 等飞抵 + 信息卡弹出

  // 讲解：应降级并标注「站内知识库」
  await page.locator("#ai-explain-btn").click();
  await expect(page.locator("#ai-output")).toContainText("站内知识库", { timeout: 45_000 });
  await expect(page.locator("#ai-output")).not.toContainText("正在连接", { timeout: 5_000 });
  // 兜底内容必须是真实文案，不能是空白
  const explainText = await page.locator("#ai-output").innerText();
  expect(explainText.length, "兜底讲解不应为空").toBeGreaterThan(20);

  // 小测：应降级并标注「站内题库」，且题目渲染出来
  await page.locator("#ai-quiz-btn").click();
  await expect(page.locator("#ai-quiz")).toContainText("站内题库", { timeout: 45_000 });
  await expect(page.locator(".quiz-item").first()).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".quiz-opt").first()).toBeVisible();
});

