#!/usr/bin/env node
// 依設定檔截圖：node shoot.cjs <config.cjs> [只拍的 name...]
// 圖存到 config.out，並寫 shots.json 給 sheet.cjs 用。設定的欄位見 SKILL.md。
const fs = require("node:fs");
const path = require("node:path");
const { launch, loadConfig } = require("./common.cjs");

// 看起來像真實資料的內容。只提醒，由人判斷；抓不到的仍要自己看圖。
const PRIVATE = [
  ["email", /[\w.+-]+@(?!(?:[\w-]+\.)*example\.(?:com|org|net)\b)[\w-]+(?:\.[\w-]+)+/g],
  ["家目錄", /(?:\/Users\/|\/home\/|C:\\Users\\)[\w.-]+/g],
  ["token", /\b(?:gh[pousr]_|github_pat_|glpat-|sk-|xox[abp]-|AKIA)[\w-]{10,}|\beyJ[\w-]{10,}\.[\w-]{10,}/g],
  ["私鑰", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
];
const redact = (s) => `${s.slice(0, 6)}…`;

const originsOf = (cfg) => new Set([cfg.baseURL, ...(cfg.allow ?? [])].map((u) => new URL(u).origin));

async function shoot(browser, cfg, shot, report) {
  const { width = 1280, height = 800, theme = "light", touch = false, pad = 16 } = shot;
  const context = await browser.newContext({
    baseURL: cfg.baseURL,
    viewport: { width, height },
    deviceScaleFactor: 2,
    colorScheme: theme,
    hasTouch: touch,
    isMobile: touch,
    locale: cfg.locale ?? "zh-TW",
    timezoneId: cfg.timezoneId ?? "Asia/Taipei",
    serviceWorkers: "block",
  });
  try {
    // 只准連自己的伺服器：畫面不能靠外部資源，也不把假資料送出去
    const allowed = originsOf(cfg);
    const outside = (u) => /^(http|ws)s?:$/.test(u.protocol) && !allowed.has(u.origin.replace(/^ws/, "http"));
    await context.route(outside, (route) => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(shot.timeout ?? 10_000);
    page.on("pageerror", (e) => report.error(`頁面錯誤：${e.message}`));
    const tell = (r) => outside(new URL(r.url())) && report.warn(`連到其他來源 ${new URL(r.url()).origin}，不同主機的已擋下`);
    page.on("request", tell);
    page.on("websocket", tell);
    page.on("response", (r) => r.status() >= 500 && report.warn(`HTTP ${r.status()} ${new URL(r.url()).pathname}`));
    if (cfg.now) await page.clock.setFixedTime(new Date(cfg.now));

    await cfg.setup?.({ page, context, shot });
    const res = await page.goto(shot.path ?? "/");
    if (res && res.status() >= 400) report.error(`${shot.path ?? "/"} 回 HTTP ${res.status()}`);
    await shot.act?.(page);
    // 滑鼠留在按鈕上會拍到移上的樣子；要拍提示時用 hover
    await page.mouse.move(-10, -10);
    if (shot.hover) await page.locator(shot.hover).hover();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(shot.wait ?? 300);

    // 先停住動畫再量位置，裁切與框才對得上。結果與 screenshot 的 animations: disabled 相同
    await page.evaluate(() => {
      for (const a of document.getAnimations()) Number.isFinite(a.effect?.getComputedTiming().endTime) ? a.finish() : a.cancel();
      return new Promise((done) => requestAnimationFrame(() => done()));
    });

    // locator 對到 0 個或多個時會失敗，不會默默拍錯地方
    let box = { x: 0, y: 0, width, height };
    if (shot.target) {
      const el = page.locator(shot.target);
      await el.scrollIntoViewIfNeeded();
      const b = await el.boundingBox();
      if (!b) throw new Error(`看不到 ${shot.target}`);
      const x = Math.max(0, b.x - pad);
      const y = Math.max(0, b.y - pad);
      box = { x, y, width: Math.min(width, b.x + b.width + pad) - x, height: Math.min(height, b.y + b.height + pad) - y };
      if (b.y + b.height > height || b.y < 0) report.warn(`${shot.target} 比視窗高，只拍到一部分：把 height 加大`);
    }
    const marks = [];
    for (const m of shot.marks ?? []) {
      const b = await page.locator(m).boundingBox();
      if (!b) throw new Error(`看不到要標的 ${m}`);
      if (b.x < box.x - 1 || b.y < box.y - 1 || b.x + b.width > box.x + box.width + 1 || b.y + b.height > box.y + box.height + 1) throw new Error(`${m} 不在拍到的範圍內`);
      marks.push({ x: b.x - box.x, y: b.y - box.y, width: b.width, height: b.height });
    }

    const seen = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      text: [document.body.innerText, ...[...document.querySelectorAll("input, textarea")].filter((e) => e.type !== "password").map((e) => e.value)].join("\n"),
    }));
    if (seen.over > 1) report.warn(`整頁可橫向捲動，超出 ${seen.over}px`);
    for (const [kind, re] of PRIVATE) for (const hit of new Set(seen.text.match(re) ?? [])) report.warn(`畫面上有像${kind}的內容：${redact(hit)}`);

    const file = `${shot.name}.png`;
    // animations: disabled 讓動畫停在固定的一格，前後兩張才比得起來
    await page.screenshot({ path: path.join(cfg.out, file), clip: box, animations: "disabled" });
    return { name: shot.name, file, width: box.width, height: box.height, theme, marks };
  } finally {
    await context.close();
  }
}

(async () => {
  const [configPath, ...only] = process.argv.slice(2);
  const cfg = loadConfig(configPath, "shoot.cjs <config.cjs> [name...]");
  const names = cfg.shots.map((s) => s.name);
  const bad = names.find((n, i) => !/^[\w-]+$/.test(n) || names.indexOf(n) !== i) ?? only.find((n) => !names.includes(n));
  if (bad !== undefined) throw new Error(`name 重複、不存在，或不是英數與連字號：${bad}`);
  fs.mkdirSync(cfg.out, { recursive: true });
  const manifest = path.join(cfg.out, "shots.json");
  const done = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf8")) : {};

  let failed = 0;
  const browser = await launch([...originsOf(cfg)].map((o) => new URL(o).hostname));
  try {
    for (const shot of cfg.shots) {
      if (only.length && !only.includes(shot.name)) continue;
      const said = new Set();
      const say = (kind) => (text) => said.has(text) || (said.add(text), console.log(`  ${kind} ${text}`));
      console.log(shot.name);
      // 失敗時不留舊圖，免得拿上一次的圖去拼
      delete done[shot.name];
      fs.rmSync(path.join(cfg.out, `${shot.name}.png`), { force: true });
      const error = (text) => (failed++, say("錯誤")(text));
      try {
        done[shot.name] = await shoot(browser, cfg, shot, { warn: say("注意"), error });
      } catch (e) {
        error(e.message);
      }
    }
  } finally {
    await browser.close();
    fs.writeFileSync(manifest, JSON.stringify(done, null, 2));
  }
  if (failed) process.exitCode = 1;
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
