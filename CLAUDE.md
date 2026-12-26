# PhysicsLab 无限物理实验室
手绘式物理沙盒，TypeScript + React + PixiJS + Three.js + Electron。1.3.0 起由云端移交到用户的 Windows 电脑，本文件夹是唯一主线。

**新对话先读**：`docs/项目交接.md`（来龙去脉、用户要求、怎么运行、下一步），再按需读 `TODO.md`、`TEST_REPORT.md`、`ARCHITECTURE.md`、`docs/原始需求.md`。
用户说“继续”时：看 `git log` 和 `TODO.md`，直接做下一项，不要停在规划。用中文沟通，结论在前。

# 给后续开发者（含 AI）的约定
- 单位全部 SI；y 轴向上；角度弧度，逆时针为正；电机 dir=1 为顺时针。
- 不得用动画冒充物理，不得用随机数冒充数据。做不到就写进 TEST_REPORT.md 和 TODO.md。
- 物理改动后跑 `npm test`；界面改动后 `npm run build` 再跑 e2e。
- `src/core` 不得依赖 DOM 或 React。
- 3D 界面不得直接改物理世界，只能通过 `Link3` 发命令；新的运行时行为写进 `host3.ts` 的 Runner，这样可在 vitest 中直接测试。
- 关节约定：a 为基体（null 表示背景），b 为转子。
- `scripts/*.ps1` 必须是带 BOM 的 UTF-8 和 CRLF，`.bat` 内容只用 ASCII。
