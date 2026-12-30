#!/usr/bin/env node
// 把 shoot.cjs 拍的圖拼成加了標籤的對照圖：node sheet.cjs <config.cjs> [只拼的檔名...]
const fs = require("node:fs");
const path = require("node:path");
const { launch, loadConfig } = require("./common.cjs");

const MAX_WIDTH = 1400; // 再寬，對話裡縮小後就看不清楚
const MAX_HEIGHT = 2000;
const MIN_SCALE = 0.7; // 14px 的字縮到這裡約 10px
const GAP = 28;
const MARGIN = 36;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const pick = (x) => (x.pick ? '<span class="pick">建議</span>' : "");

const CSS = `
*{box-sizing:border-box}
body{margin:0;width:max-content;font-family:system-ui,"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif;background:#eceff4;color:#1b2430}
main{padding:${MARGIN}px;display:grid;gap:32px}
h1,h2,h3,p{margin:0}
h1{font-size:26px}
h2{font-size:20px;margin-bottom:14px}
h3{font-size:17px;line-height:1.4}
p{font-size:14px;line-height:1.5;color:#55606e}
header p{margin-top:4px}
.row{display:flex;gap:${GAP}px;align-items:flex-start}
.row.stack{flex-direction:column}
figure{margin:0;display:grid;grid-template-rows:subgrid;grid-row:span 2;gap:8px}
.row:not(.stack){display:grid;grid-auto-flow:column;grid-auto-columns:max-content;grid-template-rows:auto auto;row-gap:8px}
figcaption{align-self:end}
.pick{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:9px;background:#1b2430;color:#fff;font-size:12px;font-weight:600;vertical-align:2px}
.shot{position:relative;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px #c5ccd6}
.shot img{display:block;width:100%;height:100%}
.mark{position:absolute;border:3px solid #e0318c;border-radius:6px}
`;

function sheetHtml(sheet, shots, dir, warn) {
  const figure = (item, scale) => {
    const s = shots[item.shot];
    if (!s) throw new Error(`沒有這張圖：${item.shot}`);
    if (!item.label) throw new Error(`${item.shot} 沒有 label`);
    const w = Math.round(s.width * scale);
    const h = Math.round(s.height * scale);
    const marks = s.marks.map((m) => `<i class="mark" style="left:${m.x * scale - 5}px;top:${m.y * scale - 5}px;width:${m.width * scale + 10}px;height:${m.height * scale + 10}px"></i>`).join("");
    const src = fs.readFileSync(path.join(dir, s.file)).toString("base64");
    return `<figure><figcaption style="width:${w}px"><h3>${esc(item.label)}${pick(item)}</h3>${item.note ? `<p>${esc(item.note)}</p>` : ""}</figcaption><div class="shot" style="width:${w}px;height:${h}px"><img src="data:image/png;base64,${src}" alt="">${marks}</div></figure>`;
  };
  const rows = sheet.rows.map((row) => {
    const scale = row.scale ?? 1;
    if (scale < MIN_SCALE) warn(`「${row.heading ?? row.items[0].label}」縮到 ${scale}，字會太小：改成裁切`);
    const widths = row.items.map((i) => (shots[i.shot]?.width ?? 0) * scale);
    const wide = widths.reduce((a, b) => a + b, 0) + GAP * (widths.length - 1) > MAX_WIDTH - 2 * MARGIN;
    return `<section>${row.heading ? `<h2>${esc(row.heading)}${pick(row)}</h2>` : ""}<div class="row${row.stack ?? wide ? " stack" : ""}">${row.items.map((i) => figure(i, scale)).join("")}</div></section>`;
  });
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style><main><header><h1>${esc(sheet.title)}</h1>${sheet.note ? `<p>${esc(sheet.note)}</p>` : ""}</header>${rows.join("")}</main>`;
}

(async () => {
  const [configPath, ...only] = process.argv.slice(2);
  const cfg = loadConfig(configPath, "sheet.cjs <config.cjs> [file...]");
  const shots = JSON.parse(fs.readFileSync(path.join(cfg.out, "shots.json"), "utf8"));
  const browser = await launch();
  try {
    for (const sheet of cfg.sheets) {
      if (only.length && !only.includes(sheet.file)) continue;
      console.log(sheet.file);
      const warn = (t) => console.log(`  注意 ${t}`);
      if (!sheet.title) throw new Error(`${sheet.file} 沒有 title`);
      const page = await browser.newPage({ viewport: { width: MAX_WIDTH, height: 800 }, deviceScaleFactor: 2 });
      await page.setContent(sheetHtml(sheet, shots, cfg.out, warn), { waitUntil: "load" });
      const { width, height } = await page.locator("main").boundingBox();
      if (width > MAX_WIDTH) warn(`寬 ${Math.round(width)}px，超過 ${MAX_WIDTH}：裁切，或少放一張`);
      if (height > MAX_HEIGHT) warn(`高 ${Math.round(height)}px，超過 ${MAX_HEIGHT}：拆成兩張圖`);
      await page.locator("main").screenshot({ path: path.join(cfg.out, sheet.file) });
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
