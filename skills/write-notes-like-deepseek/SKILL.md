---
name: write-notes-like-deepseek
description: Use when a change is non-trivial by DSH standards — behavior, architecture, cross-file contracts, process/tooling, testing strategy, or on-disk/wire/config formats — or when choosing between technical alternatives, superseding a decision, or writing a postmortem. Records the why and rejected options in .agents/notes/ with script-enforced gates; skips mechanical edits (CRUD, styling, patches, tagging, formatting). 中文：非平凡改动、方案取舍、推翻旧决定或复盘时用；机械小改跳过。
---

# Write Notes Like DeepSeek

<!-- write-notes-like-deepseek:loaded:v2 — 本会话已见过此标记就不要重读 SKILL.md。 -->

## 0. 先判要不要写

**不写，直接改代码**：纯排版/错别字/无歧义重命名、只改样式、不改行为的依赖补丁或版本打标、常规 CRUD、单模块内看 diff 就懂的局部修复。
**必须写**：改行为、架构、跨文件契约、流程/工具链、测试策略、落盘/网络/配置格式，或其他维护者会重访的决定。拿不准从严。
先查再问：`// Note:` 锚点 → 按类目录切片 → `rg --hidden --glob '!.agents/notes/archived/**' <关键词> .agents/notes/` → 模块文档。事实自己查，只有取舍才问用户。

## 1. 路径即分类

`{proposed|implemented|rejected|archived}/<class>/yyyy-mm-dd-topic.md`。class 仅六种：`feature`、`bug-fix`、`simplification`（只删不增）、`architecture`、`process`、`testing`。禁止 `INDEX.md`；日期是首次提出日。取值：`proposed` 想定未做 → `implemented` 已落地 → `rejected` 否决（仅防重犯时留）→ `archived` 封存只读。

## 2. 文件格式（脚本会核对）

前三行固定：`# Agent Note: <标题>` / 空行 / `Status: <状态>`。正文用简体中文（代码、命令、专有名词除外）。
- `proposed`: Problem → Proposal → [自由节] → Alternatives considered → Acceptance criteria → Risks
- `implemented`: Problem → Decision（现在时） → [自由节] → Alternatives considered → Consequences
- `rejected`: 冻结的 proposal 形态，结论写在 `Status`。

`## Alternatives considered` 必写：只写真考虑过的选项，先写最强理由再否；没有就写「无」，不要编。`## Consequences` 同时写收益与代价。跨篇引用用相对 Markdown 链接。

## 3–5. 操作流

- **已有归属 → 原地改事实**（路径、符号、默认值），不追加变更流水账；理由翻转才新开一篇并互链。
- **新方案**：先写 `proposed`；落地同批转 `implemented`（Status 改 implemented，Proposal→Decision，验收/Risks 并进 Consequences，删计划段）。代码与 Note 同一 commit/PR。
- **写新篇前当场审计**：按模块/关键词搜 proposed+implemented+rejected，逐篇归类（无关／部分重叠互链／完全吸收）。完全取代：新篇吸收独有理由，能删则删，否则 `archive` 并互链。
- 阈值：改动非平凡就写，别等大扫除；简单问题先查四法，不把可搜到的事实问用户。细节按需见 references。

## 6. 校验：零依赖、单入口

在宿主项目根目录运行；`SKILL_DIR` 是当前加载的 SKILL.md 所在目录（不要假定 `.agents/skills/...`，也不要 cd 进去）：

```sh
node "$SKILL_DIR/scripts/notes.mjs" verify     # 一次跑 tree + format + archive，非零即失败
node "$SKILL_DIR/scripts/notes.mjs" archive <note> [--superseded-by <新笔记>]
node "$SKILL_DIR/scripts/notes.mjs" anchors    # 可选软报告
node "$SKILL_DIR/scripts/notes.mjs" board --init board.html "项目决策看板"
```

改完 Note 必跑 verify；有 `npm run verify-notes` 就用它。要求 Node ≥22.18；无需 npx/tsx。

## References（按需读，别全读）

`when-to-write.md` 何时写/改 · `note-format.md` 格式 · `classification.md` 分类 · `archiving.md` 归档 · `verification.md` 校验 · `quality-gate.md` 写后语义自检 · `prose-checklist.md` 文风 · `simplification-checklist.md` 简化机会
