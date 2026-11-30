# Pudding UI

Pudding 的 React 组件库，包含通用控件、弹窗、图标、任务卡片和交互动效。

## 独立预览

需要 Node.js 22.18+、pnpm 11 和 Git。克隆 https://github.com/Pudding-Player/Pudding-UI.git 后，在仓库目录依次执行 pnpm install --frozen-lockfile、pnpm build、pnpm preview。

工作台使用 [Moduloom 框架](https://github.com/Moduloom/moduloom)。preview/package.json 固定下载地址，pnpm-lock.yaml 固定依赖及校验值。

默认地址为 http://127.0.0.1:4321/ ，组件总览入口 #pudding%3Acomponent-gallery，图标总览入口 #pudding%3Aicon-library。端口被占用时设置 LOOM_FRAME_PORT 后启动。

## 在应用中使用

[下载发布包](https://github.com/Pudding-Player/Pudding-UI/releases)。

执行 pnpm add https://github.com/Pudding-Player/Pudding-UI/releases/download/v0.1.2/pudding-ui-0.1.2.tgz 安装发布包。

从 @pudding/ui 导入 Button 等组件，从 @pudding/ui/icons 导入图标，同时加载 @pudding/ui/styles.css 和 @pudding/ui/motion.css。支持 React 19 与 Vite 等打包器。发布包包含 JavaScript、TypeScript 声明、样式和图片。

## Pudding 构建

[Pudding 主仓](https://github.com/Pudding-Player/Pudding) 在 packages/ui 以固定提交的子模块引用本仓库，通过 workspace 依赖使用同一组件包。主程序构建先构建 UI，再打包主窗口和托盘。升级时更新子模块提交与锁文件。

## 发布

package.json 为版本来源。先提交代码并推送对应 v<版本> 标签，再在 GitHub Actions 手动运行 Release Pudding UI，填写该已有标签。工作流核对标签与包版本一致后，使用锁文件构建组件和独立预览，发布 npm 格式压缩包与 SHA-256 校验文件。推送代码或标签只更新仓库。pnpm pack:release 可在本地生成包。

许可证为 GPL-3.0-only，见 [LICENSE](LICENSE)。

版本格式按 BGI 使用的 Semver 3 SDK 所遵循的 SemVer 2.0，支持 major.minor.patch、alpha/beta/rc 等预发布标识以及 +build 元数据。版本号由维护者在 package.json 明确设置，发布仍由 Actions 手动触发。
