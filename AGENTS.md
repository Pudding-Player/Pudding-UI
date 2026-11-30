# Pudding UI

- src/ 是唯一组件实现，preview/ 是独立预览适配。不得复制仓库。
- 使用 pnpm 与本机共享仓库，产品组件不得依赖 Pudding IPC 或会话状态。
- pnpm build 写 dist/，预览构建写 target/frame/，工具临时数据写 target/tmp/。
- 主题色组件使用白色文字和线条，并保留完整动效。图标及控件保持圆润风格。
- 维护工作站删除使用 E:/tools/Remove-Directory.ps1。仅删除本任务核实归属的资源。


## 版本号与手动发布

- 版本格式遵循 BGI 使用的 Semver 3.0.0 SDK 所采用的 SemVer 2.0，排序对齐 SemVersion.CompareSortOrderTo。major、minor、patch 按数字比较，随后逐段比较预发布标识。
- 预发布标识的数字段按数字比较，数字段排在非数字段之前，非数字段按 ASCII 字典序比较。前段相同时较长序列排在后面，正式版高于相同三段版本的预发布版。例如 alpha.2 < alpha.10 < beta.1 < rc.1 < 正式版。
- 前面各部分相同时，构建标识参与排序。无构建标识排在有构建标识之前，构建标识按点分段、逐段按 ASCII 字典序比较。例如 0.2.0 < 0.2.0+one < 0.2.0+two，0.2.0+10 < 0.2.0+2。
- package.json 是本库版本来源，由维护者明确设置。构建与打包通过 scripts/version.mjs 调用第三方 SemVer 库校验格式，手动发布时同时核对目标标签。
- Release 仅支持手动触发。推送代码、推送标签、修改版本号、构建或提交配置均不代表发布授权。
- Pudding 主仓固定本库子模块提交并通过 workspace 使用编译后的组件。提交本库后，按任务授权更新主仓的子模块引用与 pnpm 锁文件。
