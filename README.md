# puck-orbit

English | [台灣中文](README.zh-tw.md)

A Claude Code plugin marketplace for Puck Wang's agent skills.

> This is a personal project. It is not an official Anthropic project.

## Usage

```text
/plugin marketplace add puckwang/puck-orbit
/plugin install figdoc@puck-orbit
/plugin install concise@puck-orbit
/plugin install ui-design-rules@puck-orbit
/plugin install ui-showcase@puck-orbit
/plugin install teiso@puck-orbit
```

## Plugins

| Plugin | Version | Description | Repository |
|---|---|---|---|
| `figdoc` | 1.6.0 | A picture is worth a thousand words: the agent attaches diagrams on its own when explaining flows or architectures, and delivers reports and proposals as HTML pages with text and diagrams | [puckwang/figdoc-skill](https://github.com/puckwang/figdoc-skill) |
| `concise` | 0.3.0 | Write to the point: conclusion first, one idea per sentence, cut filler, but keep conditions, exceptions and risks | [plugins/concise](plugins/concise) |
| `ui-design-rules` | 0.2.0 | UI that people can use without stopping to think: 36 design rules and a six-step review process, for any project | [plugins/ui-design-rules](plugins/ui-design-rules) |
| `ui-showcase` | 0.1.0 | Screenshots people can decide from at a glance: options side by side, before and after, and edge cases, with capture and layout scripts | [plugins/ui-showcase](plugins/ui-showcase) |
| `teiso` | 0.7.0 | Docs-driven development: the project docs drive the implementation, and on the main branch they always match it | [puckwang/teiso](https://github.com/puckwang/teiso) |

Where a plugin lives:

| Condition | Location |
|---|---|
| Only a `SKILL.md`, a few documents or small helper scripts, with no build, CI or releases of its own | This repository, under `plugins/<name>/` |
| Has an application or library of its own, a build, CI or releases of its own, or a license other than Apache-2.0 | Its own repository, listed in `marketplace.json` with a `github` source |

A plugin in its own repository tracks that repository's default branch; see its README for details, other installation methods and known limitations. Run `/plugin update` to get a new version once its `plugin.json` version is bumped.

Changes are recorded per plugin: a plugin in this repository in `plugins/<name>/CHANGELOG.md`, a plugin in its own repository in that repository.

## License

[Apache-2.0](LICENSE)
