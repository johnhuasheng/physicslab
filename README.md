# 物理沙盒 1.5.1 · PhysicsLab

手绘刚体，用关节、弹簧、齿轮和电机搭建机构，运行仿真后观察运动与约束。包含二维和三维实验场景。

[打开在线演示](https://johnhuasheng.github.io/project-gallery/play/physicslab/) · [手机与电脑浏览](https://johnhuasheng.github.io/project-gallery/physicslab/) · [作品目录](https://johnhuasheng.github.io/project-gallery/)

## 从这里开始

- [操作文档](https://github.com/johnhuasheng/physicslab/tree/main/docs)
- [实现源码](https://github.com/johnhuasheng/physicslab/tree/main/src)
- [场景截图](https://github.com/johnhuasheng/physicslab/tree/main/e2e/out)

手机可查看项目介绍。在线操作建议使用电脑，部分交互依赖键盘、鼠标或 WebGL。

[MIT 许可](./LICENSE) · MIT 仅适用于 johnhuasheng 有权许可的原创程序代码。第三方代码、教程与示例、课程文档、数据、模型、硬件设计、字体和影音图片均保留各自权利及原许可。

---

## 原项目文档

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
