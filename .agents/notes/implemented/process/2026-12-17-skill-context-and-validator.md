# Agent Note: 压缩 write-notes-like-deepseek 的上下文并把校验收敛为零依赖入口

Status: implemented

## Problem

历史会话评估显示，原版 `SKILL.md` 有 195 行、15,464 字节：13 次成功加载每次返回约 8,273 字符，其中 7 次是在 compaction 后重复加载同一 Skill。文档里的校验命令统一写成 `npx tsx ...`，在已有 Node.js 的宿主上仍会触发下载与启动开销，实际会话中出现过两次 60 秒转后台。

## Decision

- `SKILL.md` 是 94 行、8,900 字节的核心卡片（原 195 行、15,464 字节，-42%）：保留先判要不要写、三个方向、先探测、路径分类、文件格式、检索四法、对话触发信号、完整交互协议、写后质量门和校验入口；详细规则继续按需读 `references/`。顶部加入 `write-notes-like-deepseek:loaded:v2` 标记，提示同一会话不要重复读取。
- 新增 `scripts/notes.mjs` 作为唯一入口，提供 `verify`、`archive`、`anchors`、`board` 四个子命令（保留命令别名）。它用 `process.execPath` 调用同目录的 TypeScript 脚本，依赖 Node.js ≥22.18 的内置类型剥离，不再需要 `npx tsx` 或固定安装路径。
- README、`package.json`、CI 模板、参考文档、脚本用法注释和安装测试都改为 `node "$SKILL_DIR/scripts/notes.mjs" ...`；文档同时说明 POSIX 与 PowerShell 的 `SKILL_DIR` 设置方式，测试覆盖全部子命令与别名、help/错误退出码、Node 版本门禁，以及 symlink 与 copy 两种安装。

## Alternatives considered

- 继续保留 15,464 字节的全文、只加去重标记：首次加载的上下文成本仍在，且标记只省掉重复加载，未解决主体过大的问题。
- 保留 `npx tsx` 作为主路径：每次都要经 npx 解析与下载，慢且在离线宿主上不可用。预编译一份 JS 或复制 TypeScript 逻辑：两份实现会漂移，维护成本高于 Node 直接执行原脚本。

## Consequences

首次加载文本从 15,464 字节降至 8,900 字节（-42%），重复读取有明确提示，按需信息仍在 `references/`。代价是运行校验要求 Node.js ≥22.18（脚本对更老版本给出明确报错），且宿主升级前无法使用这一入口。
