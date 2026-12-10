# Changelog

English | [台灣中文](CHANGELOG.zh-tw.md)

All notable changes to the `concise` plugin are recorded in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-10
### Added
- Add length limits to avoid walls of text: 40 characters per sentence, 2 commas per sentence, 3 sentences or 150 characters per paragraph, 2 consecutive prose paragraphs, 2 sentences per list item, 30 characters per line in a table cell, 20 characters per heading (#13)
- Add line-break rules: write a Chinese paragraph on one line with no breaks inside a sentence; leave a blank line between paragraphs, lists and tables; put long URLs, paths and identifiers in backticks (#13)
- Add a length check to the steps and the self-check (#13)
- Add conditions for using a table: only when each item has two or more attributes to compare; use a list when there is one column, one row, or mostly empty cells; cells may break lines with `<br>`, 30 characters per line and at most 3 lines (#13)
- Add lead-in sentences: one sentence before a table, list or diagram saying what it is (#13)
### Changed
- "Form" now follows the content instead of defaulting to a table for comparisons (#13)
- Turn the "Structure", "Before writing" and "Never cut" tables into lists (#13)

## [0.2.0] - 2026-12-07
### Added
- Add Chinese typography rules, condensed from the Chinese Copywriting Guidelines (spaces between CJK and Latin text, numbers and units, full-width punctuation, quotation marks, ellipses, proper nouns), with half-width parentheses (#11)
- Add a Chinese typography check to the steps and the self-check (#11)

## [0.1.1] - 2026-12-07
### Changed
- Use a list instead of a table when there is only one row, or when a column holds mostly full sentences (#9)
- Reword the "Headings" and "Known facts" rules (#9)

## [0.1.0] - 2026-12-06
### Added
- First release: conclusion first, one idea per sentence, cut filler, and keep conditions, exceptions and risks (#8)
