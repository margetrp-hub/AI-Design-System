# Historical Audit & Stage Notes Archive

本目录归档 `v1.26`–`v1.33` 快速迭代期的阶段性审计与同步草稿，供追溯决策背景；现行有效契约与门禁以根目录与 `docs/` 现行文档及自动化测试为准：

| 归档文件 | 原阶段定位 | 现行替代真源 |
| --- | --- | --- |
| `ops-sync-plan.md` | `v1.32` 下游同步与硬编码清理方案 | `scripts/audit-hardcoded.mjs`、`tests/hardcoded.test.mjs` |
| `hardcoded-colors-audit.md` | 硬编码颜色分类与状态色门禁说明 | `scripts/audit-colors.mjs`、`tests/hardcoded-colors.test.mjs` |
| `css-layer-audit.md` | CSS `@layer` 与 `!important` 纪律审计 | `scripts/check-css-layers.mjs`、`tests/css-layers.test.mjs`、`docs/ARCHITECTURE-LAYERS.md` |
| `shell-and-gaps.md` | `v1.31` 结构性缺口清单（已在 `v1.33+` 关闭） | `docs/components.md`、`docs/micro-interactions.md` |
| `project-absorption-ledger.md` | `v1.26` 全站项目组件吸收阶段台账 | `docs/design-absorption.md`、`docs/components.md` |
