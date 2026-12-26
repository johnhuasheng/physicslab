# PhysicsLab 无限物理实验室

手绘式交互物理沙盒：画出图形，用关节、弹簧、齿轮、电机组装，点击运行，由物理引擎实时计算运动。

## 启动
- Windows：双击 `scripts\安装并启动.bat`（首次会自动准备 Node.js、安装依赖并打开窗口，之后离线可用）。
- 命令行：`npm install`，然后 `npm run dev`；生产构建 `npm run build`。
- 桌面版：`npm run desktop`；Windows 安装程序双击 `scripts\生成安装包.bat` 或 `npm run dist:win`。

## 测试
- `npm test`：物理公式、几何识别等单元测试。
- `npm run build` 后 `npm run e2e`：浏览器真实操作验收，可加名称只跑一项，如 `node e2e/run.mjs three`。
- `node e2e/desktop.mjs`：桌面外壳；`node e2e/perf.mjs`：大量物体性能。

接手开发先读 `docs/项目交接.md`。更多见 `docs/操作教程.md`、`ARCHITECTURE.md`、`PROGRESS.md`、`TEST_REPORT.md`。
