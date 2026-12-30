// shoot.cjs 與 sheet.cjs 共用：找專案裡的 Playwright、讀設定檔
const path = require("node:path");
const { createRequire } = require("node:module");

function playwright() {
  // 先用專案安裝的 (從目前的目錄往上找)，再用這台電腦的
  for (const req of [createRequire(path.join(process.cwd(), "x.js")), require]) {
    for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
      try {
        return req(name);
      } catch (e) {
        if (e.code !== "MODULE_NOT_FOUND") throw e;
      }
    }
  }
  throw new Error("找不到 Playwright：在裝有 playwright 的專案目錄執行");
}

/**
 * 專案的 Playwright 沒有對應的瀏覽器時，用 CHROMIUM 指定執行檔。
 * 瀏覽器只解析得到 `hosts`：WebSocket 與轉址不經過 Playwright 的 route，要在這一層擋。
 */
const launch = (hosts = []) =>
  playwright().chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
    args: ["--no-proxy-server", `--host-resolver-rules=${["MAP * ~NOTFOUND", ...hosts.map((h) => `EXCLUDE ${h}`)].join(", ")}`],
  });

/** `out` 等相對路徑以設定檔所在的目錄為準 */
function loadConfig(file, usage) {
  if (!file) throw new Error(`用法：node ${usage}`);
  const full = path.resolve(file);
  const cfg = require(full);
  if (!cfg.out) throw new Error("設定檔缺少 out");
  return { ...cfg, out: path.resolve(path.dirname(full), cfg.out) };
}

module.exports = { launch, loadConfig };
