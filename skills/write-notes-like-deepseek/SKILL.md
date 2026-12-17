---
name: write-notes-like-deepseek
description: Use when a change is non-trivial by DSH standards — behavior, architecture, cross-file contracts, process/tooling, testing strategy, or on-disk/wire/config formats — or when choosing between technical alternatives, superseding a decision, or writing a postmortem. Records the why and rejected options in .agents/notes/ with script-enforced gates; skips mechanical edits (CRUD, styling, patches, tagging, formatting). 中文：非平凡改动、方案取舍、推翻旧决定或复盘时用；机械小改跳过。
---

# Write Notes Like DeepSeek

<!-- write-notes-like-deepseek:loaded:v2 — 本会话已见过此标记就不要重读 SKILL.md。 -->

> 方法提炼自 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的工程实践。
> 优先级：宿主项目的 `AGENTS.md` / `CLAUDE.md` 与用户的直接指令**高于本 Skill**；本 Skill 是默认契约，不是更高法律。

## 红线：先判要不要写，再谈怎么写

**不写，直接改代码**：纯排版/错别字/无歧义重命名、只改样式、不改行为的依赖补丁或版本打标、常规 CRUD、单模块内看 diff 就懂的局部修复。
**必须写**：改行为、架构、跨文件契约、流程/工具链、测试策略、落盘/网络/配置格式，或其他维护者会重访的决定。拿不准从严。
**写之前对照三个方向**：**往前看（立新规）**——跨模块契约、状态流转、访问边界、运行时不变量；**往回看（记妥协）**——为看不见的约束放弃主流方案；**做减法（收窄）**——重构、裁剪、API 收窄的退出条件与迁移边界。代码和单测说不出来的意图、边界、取舍，就是非平凡。

- **优先就地同步，非必要不新建**：已有归属的改动直接更新那篇 Note 的事实（路径、符号、默认值），不追加变更流水账。
- **禁止把一篇 Note 改成另一个决定**：事实就地改；决定或理由翻转 → 新开一篇并互链，禁止只靠 git 当旧理由的唯一副本。
- **写新篇当场审计，不准推迟**：按模块名/关键词搜 proposed + implemented + rejected，逐篇分类（无关 / 部分重叠互链 / 完全吸收 / 过时提案）；分类结果随新 Note 落盘。
- **垃圾不进归档**：过时提案转 `Status: rejected — <原因>`，无防坑价值的被否记录直接物理删除。

## 0. 先探测，再落地

1. 有 `AGENTS.md` / `CLAUDE.md` / 贡献指南 → 读它；有 `docs/adr/`、`docs/decisions/`、Issue 模板等现成决定记录 → 沿用，状态和种类按本 Skill 的文件夹来。
2. 没有 → 按标准结构建 `.agents/notes/{proposed,implemented,rejected,archived} × 6 class`；用到哪个目录就建哪个，空目录不必预建，别精简成单目录。
3. 团队长期仓库 → 在相同结构上叠加：`CONTRIBUTING.md` / PR 模板加一句「重要改动必带一篇笔记」，并把校验接进 CI。

## 1. 路径即分类

`{proposed|implemented|rejected|archived}/<class>/yyyy-mm-dd-topic.md`，文件名日期是首次提出日。
**Lifecycle**：`proposed` 想法阶段 · `implemented` 已落地、与代码同批同步 · `rejected` 审慎否掉（仅防重犯时留，否则删整组）· `archived` 已完成且未来参考价值低的 implemented 记录，冻结不可改。
**Class**：`feature` 新能力 · `bug-fix` 修缺陷 · `simplification` 只删不增 · `architecture` 结构怎么搭 · `process` 工具和流程 · `testing` 测试怎么写。`refactor` 不单列；不建 `INDEX.md`。细则见 `references/classification.md`。

## 2. 文件格式（脚本会核对）

前三行固定：`# Agent Note: <标题>` / 空行 / `Status: <状态>`；Status 必须与所在 lifecycle 一致（`rejected` 带原因），正文用简体中文（代码、命令、专有名词除外）。
- `proposed`: Problem → Proposal → [自由节] → Alternatives considered → Acceptance criteria → Risks
- `implemented`: Problem → Decision（现在时） → [自由节] → Alternatives considered → Consequences
- `rejected`: 冻结的 proposal 形态，结论写在 `Status`。

`## Alternatives considered` 必写：只写真考虑过的选项，先写最强理由再否；没有就写「无」，不要编。`## Consequences` 同时写收益与代价。模板见 `templates/`。

## 3. 动手前检索历史决策（去中心化 4 法）

1. **入口注释（若有）**：顺着 `// Note: ...` 读；没有就走下面三法，不要为了检索补锚点。
2. **分类树物理切片**：按意图直切目录（架构看 `implemented/architecture/`，避坑看 `rejected/`）。
3. **精准全局检索**：`rg --hidden --glob '!.agents/notes/archived/**' "<机制名或关键词>" .agents/notes/`
4. **模块文档下钻**：子模块 README 的 Markdown 链接直达对应 Note。

**问用户之前，先自己查。** 四法能答的事实不要抛给用户；只有真正的决策才占用用户时间。

## 4. 什么时候写、什么时候改

**对话里的触发信号**（机械改动除外）：拍板新路线（“就选 X”“决定用 X”）→ 写 Note；比较中（“X 和 Y 怎么选”“为什么倾向 X”）→ 备选记录；同一段理由被解释了第二遍 → 该写下来了。

- **既有架构重构 / 路径迁移 / 参数改动** → **首选原地同步**：在持有该决定的老 Note 里修正事实，不另起新篇，也不追加流水账；理由变了才新建。
- **写新 Note 之前** → 按模块名/关键词搜活跃笔记并当场分类（见文首「当场审计」），禁止留到大扫除。
- **新想法、还没动手** → 先写 `proposed`；**施工完（proposed → implemented）同一次改动里做完**：① 移到 `implemented/<class>/`，文件名日期不动；② 改 `Status: implemented`；③ `## Proposal` → 现在时 `## Decision`；④ `## Acceptance criteria` / `## Risks` 折进 `## Consequences`（或现在时 `## Testing`）；⑤ 删计划段。与代码同批落盘——git 场景即同一 commit/PR。
- **方案被部分取代** → 两篇都留、双方相对链接，只更新仍成立的事实，禁止归档。**完全取代** → 新 Note 接管旧篇全部独特理由/备选/后果/验证缺口，能删则删，否则归档并互链；指针写在新笔记里。
- **免写场景**：见文首红线，直接提交代码。

**交互协议（向用户提问时）：**

1. **先分 facts 和 decisions**：环境里查得到的事实（代码、笔记树、rg）自己查完；只有真正要拍板的取舍才占用用户时间。
2. **一轮全抛**：所有待拍板的问题编号列出，每题独立一行给推荐答案 `➡️ <推荐>`；用户可按编号批量应答，不挤牙膏。
3. **收敛靠确认门，不靠题数上限**：落笔/动手前复述全部决定，用户确认达成共识后再执行；没确认不动手。
4. **开放决策超过五个是信号，不是配额**：说明改动太大——拆成多篇笔记，或先交 proposed 草稿走评审。

## 5. 怎么写好

- `## Consequences` 同时写**代价和收益**。自由节放 `Decision` 与 `Alternatives` 之间，保留可检索的机制名与 `must / may / never` 时序强调。
- 跨 Note 引用用相对 Markdown 链接，不要裸数字。宿主已有惯例时，可在入口留 `// Note: ...` 锚点（非门禁）。
- 文风见 `references/prose-checklist.md`，简化机会见 `references/simplification-checklist.md`。
- 写完后过一遍 `references/quality-gate.md` 的语义自检，只向用户报**缺口和写得好的地方**（≤5 行），缺口给具体修法。结构靠脚本，意思靠人点头。

## 6. 校验：零依赖、单入口

在宿主项目根目录运行；`SKILL_DIR` 是当前加载的 SKILL.md 所在目录。先设置它，例如 POSIX：

```sh
export SKILL_DIR="/绝对路径/skills/write-notes-like-deepseek"   # 换成实际加载目录
node "$SKILL_DIR/scripts/notes.mjs" verify     # 一次跑 tree + format + archive，非零即失败
node "$SKILL_DIR/scripts/notes.mjs" archive <note> [--superseded-by <新笔记>]
node "$SKILL_DIR/scripts/notes.mjs" anchors    # 可选软报告
node "$SKILL_DIR/scripts/notes.mjs" board --init board.html "项目决策看板"
```

PowerShell：`$SKILL_DIR = "C:\绝对路径\write-notes-like-deepseek"`（不要假定 `.agents/skills/...`，也不要 cd 进去）。改完 Note 必跑 verify；有 `npm run verify-notes` 就用它。要求 Node ≥22.18；无需 npx/tsx。

## References（按需读，别全读）

`when-to-write.md` 何时写/改 · `note-format.md` 格式 · `classification.md` 分类 · `archiving.md` 归档 · `verification.md` 校验 · `quality-gate.md` 写后语义自检 · `prose-checklist.md` 文风 · `simplification-checklist.md` 简化机会
