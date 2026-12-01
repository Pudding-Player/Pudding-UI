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

## 日期与定时任务组件

`ScheduleTimeField` 提供小时、分钟输入与循环滚轮；`ScheduleDateField` 提供日期输入与日历弹层。预览入口为 `#pudding%3Aschedule-time-field` 和 `#pudding%3Aschedule-date-field`，支持独立使用和放入弹窗。

`ScheduleEditor` 包含指定日期、按天、每周和每月的重复设置、任务库搜索、任务添加、拖动排序和确认弹窗。预览入口为 `#pudding%3Aschedule-editor`，组件总览也提供完整交互入口。调用方通过 `loadActions` 提供任务库，通过 `onSave` 保存 `ScheduleInput<Binding>`；`Binding` 由调用方定义，本库不连接调度服务、不依赖 Pudding IPC。主程序仅保留接口适配并使用本库同一份组件与样式。

`ScheduleCard` 和 `ScheduleMenu` 提供受控的定时任务列表项、开关和更多菜单；主程序保留运行、启停和删除接口。预览入口为 `#pudding%3Aschedule-card`，可以打开完整编辑器。

## Pudding 构建

默认正文字体为 Noto Sans SC，源文件与上游提交、SHA-256 存放在 `assets/fonts/`，字体采用 OFL-1.1 授权，允许商用、修改和嵌入。字体授权独立于本库的 GPL，随发布包与生产 CSS 保留。

`pnpm build` 自动扫描 `src/` 和 `preview/` 文案，以 HarfBuzz 裁成字重 400–700 的 WOFF2。消费方构建可追加 `--text-dir <相对 UI 库根目录的源码路径>`，支持多个目录；Pudding 主程序已将 `web/src/` 接入正常构建与打包流程。完整 TTF 仅作为构建输入，不进入组件发布包或软件前端；文案以外的动态字符回退系统字体。运行时无需访问字体服务。

[Pudding 主仓](https://github.com/Pudding-Player/Pudding) 在 packages/ui 以固定提交的子模块引用本仓库，通过 workspace 依赖使用同一组件包。主程序构建先构建 UI，再打包主窗口和托盘。升级时更新子模块提交与锁文件。

## 发布

package.json 为版本来源。先提交代码并推送对应 v<版本> 标签，再在 GitHub Actions 手动运行 Release Pudding UI，填写该已有标签。工作流核对标签与包版本一致后，使用锁文件构建组件和独立预览，发布 npm 格式压缩包与 SHA-256 校验文件。推送代码或标签只更新仓库。pnpm pack:release 可在本地生成包。

许可证为 GPL-3.0-only，见 [LICENSE](LICENSE)。

版本格式按 BGI 使用的 Semver 3 SDK 所遵循的 SemVer 2.0，支持 major.minor.patch、alpha/beta/rc 等预发布标识以及 +build 元数据。版本号由维护者在 package.json 明确设置，发布仍由 Actions 手动触发。
