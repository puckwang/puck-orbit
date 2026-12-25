# 操作檢查

截圖看不出來的問題，用這些方法找。只做和這次改動有關的項目；工具不限，能做到「看什麼」那一欄就好。

## 逐項檢查

| 規則 | 怎麼做 | 看什麼 |
|---|---|---|
| A5 | 列出後端會送來的錯誤、狀態與動作，再傳一個不存在的值 | 每個都有文字；沒見過的不是空白，也不讓畫面壞掉 |
| A6 | 搜尋改到的名稱與行為，包含說明、`aria-label`、錯誤訊息與各語系 | 引用的按鈕名稱與畫面相同，沒有殘留舊的說法 |
| B3、E6 | 放超長的內容；在同一個位置快速按兩下；讓新的一筆在按下前插進來 | 被截斷的不能直接同意；第二下不會作用在別筆；批次不含收合的項目 |
| B7 | 放超過上限的筆數，以及三個開頭相同的長名稱 | 寫明只列前幾筆；三個名稱仍分得出來 |
| C2 | 量「淺色、深色」乘「平常、移上、按下」的對比；浮動按鈕放在最亮、最暗、最花的背景上 | 文字至少 4.5，圖示與邊框至少 3 |
| C6 | 用下方的程式掃各種尺寸；另外打開每個選單、面板與提示，也在全螢幕裡打開 | 不超出畫面、不互相蓋住 |
| C7 | 網路調慢後重新整理；長清單停在中間時加入新資料 | 正在看的內容沒有移動 |
| D6 | 先寫下沒用過的人以為會怎樣，再試：上一頁、重新整理、中鍵點連結、按住移開再放開、貼上、只移動焦點、只改選項 | 結果和預期相同；沒有突然換頁、送出或遺失內容 |
| D7 | 只用鍵盤走完任務，每次操作後看 `document.activeElement`；開兩層再按 Esc；用中文輸入法選字後按 Enter | 焦點不會掉到 `body`；一次關一層；選字不會送出 |
| D8 | 用觸控模擬走一次 | 不用拖曳、不用滑過也做得完 |
| E1 | 打到一半時依序試：換頁再回來、送出中繼續打、讓送出失敗、背景更新 | 文字與勾選都還在 |
| E2 | 開兩個分頁改同一筆；只改一欄後儲存；用已經有的名稱新增 | 別處的修改還在；沒改的欄位不變；同名被擋下 |
| E3 | 讓每個資料來源各跑一次：很慢、失敗、空、已有資料後才失敗 | 四種畫面不同；失敗時有原因與重試 |
| E4 | 請求延遲 2 秒，連按兩下 | 只有按下的那顆顯示處理中；只送出一次 |
| E5 | 讓後端回部分成功、逾時、忽略其中一欄；送出後關掉對話框 | 訊息與實際結果相同；關掉後仍看得到失敗 |
| E7 | 列出改了這個設定後哪些要變、哪些要保留；再重新整理、換語言、隔天回來。先把條件欄位填錯，再切到不顯示它的模式 | 該變的變，選過的還在；主要按鈕仍能用 |
| E8 | 頁面放著 2 分鐘，再中斷網路 | 時間會前進；斷線時看得出不是最新 |

## 版面檢查 (C6)

尺寸至少包含：320、390、768、1024、1440px 寬，以及矮的 1280×720 與橫放手機 844×390。用最長的語系與最長的資料，側欄開與關各一次。

把這段貼進瀏覽器的 console，或用 Playwright 的 `page.evaluate` 執行。先打開要檢查的選單或對話框。

```js
(() => {
  const problems = [];
  const name = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.innerText || el.name || '').trim().slice(0, 30)}"`;
  const root = document.documentElement;
  const width = root.clientWidth;
  if (root.scrollWidth > width) problems.push(`整頁可橫向捲動：${root.scrollWidth} > ${width}`);

  // 開著 modal 時，背後的按鈕本來就按不到，只看最上層；已關閉而隱藏的不算。
  const scope = [...document.querySelectorAll('dialog:modal, [aria-modal="true"]')].filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true })).at(-1) || document;
  const controls = scope.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=menuitem], [role=tab]');
  const scroll = [scrollX, scrollY];
  for (const el of controls) {
    if (el.disabled || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    if (box.left < -1 || box.right > width + 1) problems.push(`超出左右邊界：${name(el)}`);
    if (box.top < -1 || box.bottom > innerHeight + 1) problems.push(`上下看不完整：${name(el)}`);
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    const label = hit?.closest('label');
    if (hit && !el.contains(hit) && !hit.contains(el) && label?.control !== el) problems.push(`被蓋住：${name(el)}，上面是 ${name(hit)}`);
    if (box.width < 24 || box.height < 24) problems.push(`小於 24px：${name(el)} ${Math.round(box.width)}×${Math.round(box.height)}`);
  }
  scrollTo(...scroll);
  return problems;
})();
```

結果要人工判斷：句子裡的連結可以小於 24px，比畫面高的輸入框也會列為「看不完整」。它看不出文字重疊、省略後認不出來，或元件內部被裁掉，這些仍要看截圖。它會捲動頁面，跑完後巢狀捲動區的位置可能改變。

## 換環境再看一次

一般的 Chromium 測不出這些問題，改到對應的東西時才需要：

- **SVG 小字、畫布、錄影或錄音**：加測 WebKit。
- **畫布與圖片輸出**：加測 `deviceScaleFactor: 2`。
- **可以列印的頁面**：輸出 PDF，數頁數，確認沒有多出空白頁、廣告或工具列。
- **伺服器端渲染**：用 production build 跑，console 不能有錯誤。
- **自訂按鈕、開關**：開強制色彩 (`forcedColors: 'active'`)，確認邊框與焦點框還在。
