# 正式版本包与消费方锁版本（canonical）

状态：v1.44.1 基线（main `39b60c5`）起生效的推荐方案。本文是发版与接入的唯一口径；
`docs/integration.md` 中 1.27.0 时代的 vendor 拷贝说明为历史遗留，冲突时以本文为准。

## 现状（已核实）

- 根 `package.json` 为 `private: true`，npm workspaces 共 6 包，锁步同一版本：
  `tokens / styles / effects / stream / ui(Vue) / react(React)`，包内互依赖为精确版本
  （如 `@ai-design-system/react` 依赖其余四包 `1.44.1`，无 `^`/`~`）。
- 6 个子包均为 `private: true`、无 `publishConfig`：`npm pack` 可用，`npm publish` 会被拒绝。
  这是防误发的护栏，保留到明确决定上 registry 为止。
- 已有 `.github/workflows/release.yml`：推 `v*` tag → `npm run check` → `pack:all` →
  `check:packages`（隔离消费方沙箱装 tarball 并构建）→ GitHub Release 附全部 `.tgz` + Skill zip。
  缺口：tag 与 `package.json` 版本无一致性校验、`workflow_dispatch` 可从任意分支发版、
  无校验和/清单、无构建溯源（provenance）。
- 消费方现状：ohlao-ops（pnpm）以 `file:vendor/*.tgz` + `pnpm.overrides` 锁 1.44.1；
  nisoo `go/webui` 以 `file:./vendor/*.tgz` 冻结在 1.25.0，已漂移 19 个小版本。
  vendor 二进制进下游 git、升级靠手抄拷贝，是漂移的根源，停用。

## 三条路线对比

| 维度 | A. GitHub Release tgz + 锁文件（推荐） | B. GitHub Packages (npm) | C. npm 公开发布 |
|---|---|---|---|
| 包名改动 | 无，`@ai-design-system/*` 不变 | **必须改名**：GitHub Packages 要求 scope = 仓库 owner，即 `@margetrp-hub/*`，全部 import 与内部依赖改名；或新建同名 org 迁仓 | 需先在 npm 建 `ai-design-system` org 占 scope（当前该 scope 下无已发布包，但不等于 scope 可用，需实名注册验证） |
| 消费方鉴权 | 无（公开仓库 Release 直链） | 即使公开包，npm 客户端也要 PAT（`read:packages`）；每个消费方 CI/ Docker 构建都要配 `.npmrc` + secret | 无鉴权，`npm i @ai-design-system/react@1.44.1` 一行 |
| 锁版本强度 | 精确 URL + 锁文件 integrity（sha512）；升级 = 改 5 处 URL 的 PR | 精确版本 + 锁文件 integrity | 同左，且有 dist-tag / deprecate 等 registry 治理 |
| 离线/可复现 | 锁文件固定 URL+哈希；安装需能访问 GitHub（消费方装依赖本就需要网络） | 需访问 npm.pkg.github.com + token | 需访问 registry.npmjs.org |
| 暴露面 | 与现在相同（公开仓库） | 同左 | 包进入公共生态：命名占用、被陌生人依赖后的兼容承诺、安全响应预期；`private:true` 须移除 |
| 运维成本 | 现有 workflow 补强即可，零新账号/secret | 改名迁移 + token 轮换 + 每消费方接入改造 | npm org、2FA、trusted publishing (OIDC) 配置、发布治理 |
| 适合时点 | 现在：消费方只有 ohlao-ops、nisoo 两个自有项目 | 仓库迁入 `ai-design-system` org 时再议 | 决定对外开源分发、需要外部用户零摩擦安装时 |

**推荐 A，理由**：两个消费方都是自有项目，registry 的分发便利换不回改名（B）或公共生态承诺（C）的成本；
A 复用已跑通的 `pack:all` + `check:packages` + Release 链路，只补 tag 校验、校验和与消费方规范，
即可实现「正式版本包 + 锁版本依赖 + 停手抄/停冻结 vendor」。将来若对外分发，C 是升级路径，
届时包内容与版本纪律不变，只加 publish 步骤。

## 发版流程（维护者）

1. `node scripts/bump-version.mjs <x.y.z> --include-lockfile` 锁步升版（根 + 6 包 + 内部依赖 + 锁文件），
   更新 CHANGELOG，合并到 main。
2. 在该提交打 tag `v<x.y.z>` 并推送。tag 必须与根 `package.json` 的 `version` 完全一致，
   否则 release workflow 直接失败（防发错版）。
3. workflow 自动：`npm ci` → 版本一致性校验 → `npm run check` → `pack:all` → `check:packages`
   → 生成 `SHA256SUMS` 与 `release-manifest.json`（每包文件名/版本/字节/sha256/消费 URL）
   → 构建溯源 attestation → GitHub Release 附 6 个 `.tgz` + Skill zip + 校验和 + 清单。
4. `workflow_dispatch` 只允许补跑已存在的 tag（必填 `tag` 输入并 checkout 该 tag），
   不再允许从分支直接发版。
5. 建议仓库设置：tag protection 规则保护 `v*`（Release 资产技术上可被维护者替换，
   消费方锁文件 integrity + `SHA256SUMS` 是第二道防线）。

版本纪律：锁步单版本不变；破坏性变更升 major（1.x 快速迭代期消费方靠精确锁定自保，
但不把 breaking 塞进 patch）；已发版本不重打、不覆盖资产，修错发新 patch。

## 消费方接入（ohlao-ops / nisoo / 新项目）

原则：**精确锁定、整组同版、锁文件入仓、禁止 vendor 拷贝与手抄 CSS/token**。
React 消费方装 5 包（`tokens/styles/effects/stream/react`），Vue 换 `ui`，全栈 6 包。
因包内互依赖是精确版本且未上 registry，**必须整组声明**，只装 `react` 一个会回源公共 registry 404；
pnpm 还必须用 `overrides` 把传递依赖指到同一批 URL。

### pnpm（ohlao-ops 现行栈）

`frontend/package.json`（以 1.44.1 为例，升级时整组替换版本号）：

```jsonc
{
  "dependencies": {
    "@ai-design-system/effects": "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-effects-1.44.1.tgz",
    "@ai-design-system/react":   "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-react-1.44.1.tgz",
    "@ai-design-system/stream":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-stream-1.44.1.tgz",
    "@ai-design-system/styles":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-styles-1.44.1.tgz",
    "@ai-design-system/tokens":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-tokens-1.44.1.tgz"
  },
  "pnpm": {
    "overrides": {
      "@ai-design-system/effects": "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-effects-1.44.1.tgz",
      "@ai-design-system/react":   "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-react-1.44.1.tgz",
      "@ai-design-system/stream":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-stream-1.44.1.tgz",
      "@ai-design-system/styles":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-styles-1.44.1.tgz",
      "@ai-design-system/tokens":  "https://github.com/margetrp-hub/AI-Design-System/releases/download/v1.44.1/ai-design-system-tokens-1.44.1.tgz"
    }
  }
}
```

然后 `pnpm install`，提交 `pnpm-lock.yaml`（含 tarball integrity），删除 `vendor/` 目录与旧 tgz。
CI / Docker 用 `pnpm install --frozen-lockfile`。

### npm

同上把 5 个 URL 写进 `dependencies`（npm 靠顶层同版去重满足内部精确依赖，无需 overrides），
`npm install` 后提交 `package-lock.json`，CI 用 `npm ci`。Vue 项目把 `react` 换成
`ai-design-system-ui-<version>.tgz`，并自备 peer：`vue ^3.5.32`、`reka-ui ^2.11.0`；
React 自备 `react ^18.3.0 || ^19.0.0`。

### 升级 / 回滚

- 升级 = 一个 PR：整组 URL 版本号一起改 → 重新 install 更新锁文件 → 跑消费方
  typecheck/test/build + 页面抽查 → 合并。禁止只升其中一包、禁止 `^`/`~`/`latest`。
- 回滚 = revert 该 PR（锁文件随之回到旧 URL+integrity），不需要动上游。
- nisoo 从 1.25.0 直升当前版跨度大：单独 PR、先升到最新正式版再修 API/CSS 差异，
  不要逐版爬；差异面以 CHANGELOG 1.26→目标版为准逐项核对。

### 漂移门禁（消费方 CI）

把 `scripts/check-consumer-pin.mjs` 拷入消费方仓库（或以 raw URL 固定版本引用），CI 里跑：

```sh
node scripts/check-consumer-pin.mjs --package-json frontend/package.json --expect 1.44.1
```

它校验：整组 `@ai-design-system/*` 齐全且同版、全部为 Release URL 精确锁定
（`file:vendor/...` 会报 deprecated 警告、`^`/`~` 直接失败）、pnpm overrides 与 dependencies 一致。
`--expect` 填消费方当前批准版本；上游发新版时巡检比对该值，落后即开升级 PR，而不是默默漂移。
