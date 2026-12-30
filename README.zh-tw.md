# puck-orbit

[English](README.md) | 台灣中文

Puck Wang 的 Agent Skills，以 Claude Code plugin marketplace 的形式發布。

> 本專案為個人作品，並非 Anthropic 官方專案。

## 使用方式

```text
/plugin marketplace add puckwang/puck-orbit
/plugin install figdoc@puck-orbit
/plugin install concise@puck-orbit
/plugin install ui-design-rules@puck-orbit
/plugin install ui-showcase@puck-orbit
/plugin install teiso@puck-orbit
```

## Plugin 列表

| Plugin | 版本 | 說明 | Repo |
|---|---|---|---|
| `figdoc` | 1.6.0 | 文不如圖：說明流程、架構時主動附圖；報告、提案輸出成有圖有文的 HTML 頁面 | [puckwang/figdoc-skill](https://github.com/puckwang/figdoc-skill) |
| `concise` | 0.3.0 | 寫得簡單扼要：結論先行、一句一事、刪贅字，但不刪條件、例外與風險 | [plugins/concise](plugins/concise) |
| `ui-design-rules` | 0.2.0 | 讓使用者不用停下來想就會用的 UI：36 條設計規則與六步檢查流程，適用任何專案 | [plugins/ui-design-rules](plugins/ui-design-rules) |
| `ui-showcase` | 0.1.0 | 把畫面拍成一眼能選、能確認的展示圖：多案對照、改前改後、各種情況，附截圖與拼圖腳本 | [plugins/ui-showcase](plugins/ui-showcase) |
| `teiso` | 0.7.0 | 以文件驅動開發的 skill 集：專案文件是實作的依據，主分支上的文件永遠等於實作 | [puckwang/teiso](https://github.com/puckwang/teiso) |

plugin 依下表決定放在哪裡：

| 條件 | 位置 |
|---|---|
| 只有 `SKILL.md`、少量文件或輔助腳本，沒有建置、CI 與獨立 Release | 本 repo 的 `plugins/<名稱>/` |
| 本身是程式或函式庫，有建置、CI 或獨立 Release，或授權不是 Apache-2.0 | 獨立 repo，在 `marketplace.json` 以 `github` 來源列出 |

獨立 repo 的 plugin 跟著該 repo 的預設分支更新，詳細說明、其他安裝方式與已知限制見該 repo 的 README。plugin 升版 (`plugin.json` 的 version) 後，執行 `/plugin update` 取得新版本。

變更紀錄以 plugin 為單位：本 repo 的 plugin 記在 `plugins/<名稱>/CHANGELOG.md`，獨立 repo 的記在該 repo。

## 授權

[Apache-2.0](LICENSE)
