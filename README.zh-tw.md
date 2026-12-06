# puck-orbit

[English](README.md) | 台灣中文

Puck Wang 的 Agent Skills，以 Claude Code plugin marketplace 的形式發布。

> 本專案為個人作品，並非 Anthropic 官方專案。

## 使用方式

```text
/plugin marketplace add puckwang/puck-orbit
/plugin install diagram-first@puck-orbit
/plugin install concise@puck-orbit
```

## Plugin 列表

| Plugin | 版本 | 說明 | Repo |
|---|---|---|---|
| `diagram-first` | 1.4.0 | 文不如圖：說明流程、架構時主動附上 ASCII 或 Mermaid(ELK)圖 | [puckwang/diagram-first-skill](https://github.com/puckwang/diagram-first-skill) |
| `concise` | 0.1.0 | 寫得簡單扼要：結論先行、一句一事、刪贅字，但不刪條件、例外與風險 | [plugins/concise](plugins/concise) |

plugin 放在獨立的 repo 並跟著該 repo 的預設分支更新，或放在本 repo 的 `plugins/`。plugin 升版(`plugin.json` 的 version)後，執行 `/plugin update` 即可取得新版本。放在獨立 repo 的 plugin，詳細說明、其他安裝方式與已知限制請見該 repo 的 README。

## 授權

[Apache-2.0](LICENSE)
