# puck-orbit

English | [台灣中文](README.zh-tw.md)

A Claude Code plugin marketplace for Puck Wang's agent skills.

> This is a personal project. It is not an official Anthropic project.

## Usage

```text
/plugin marketplace add puckwang/puck-orbit
/plugin install diagram-first@puck-orbit
/plugin install concise@puck-orbit
```

## Plugins

| Plugin | Version | Description | Repository |
|---|---|---|---|
| `diagram-first` | 1.4.0 | A picture is worth a thousand words: when explaining flows or architectures, the agent attaches an ASCII or Mermaid (ELK) diagram on its own | [puckwang/diagram-first-skill](https://github.com/puckwang/diagram-first-skill) |
| `concise` | 0.1.0 | Write to the point: conclusion first, one idea per sentence, cut filler, but keep conditions, exceptions and risks | [plugins/concise](plugins/concise) |

A plugin lives either in its own repository, tracking that repository's default branch, or in this repository under `plugins/`. Run `/plugin update` to get a new version once its `plugin.json` version is bumped. For a plugin in its own repository, see that repository's README for details, other installation methods and known limitations.

## License

[Apache-2.0](LICENSE)
