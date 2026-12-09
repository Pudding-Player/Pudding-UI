import type * as Icons from "@pudding/ui/icons";

export const iconDefinitions: {
  id: string;
  name: keyof typeof Icons;
  label: string;
}[] = [
  ["sidebar", "Sidebar", "侧栏"],
  ["close", "Close", "关闭"],
  ["search", "Search", "搜索"],
  ["chat", "Chat", "对话"],
  ["history", "History", "历史记录"],
  ["bridge", "Bridge", "桥接"],
  ["model", "Model", "模型"],
  ["plugin", "Plugin", "扩展"],
  ["settings", "Settings", "设置"],
  ["help", "Help", "帮助"],
  ["clock", "Clock", "时钟"],
  ["calendar", "Calendar", "日历"],
  ["sun", "Sun", "白昼"],
  ["moon", "Moon", "黑夜"],
  ["chevron", "Chevron", "展开箭头"],
  ["folder", "Folder", "文件夹"],
  ["plus", "Plus", "添加"],
  ["send", "Send", "发送"],
  ["refresh", "Refresh", "刷新"],
  ["stop", "Stop", "停止"],
  ["alert", "Alert", "提醒"],
  ["check", "Check", "勾选"],
  ["copy", "Copy", "复制"],
  ["more", "More", "更多"],
  ["pin", "Pin", "置顶"],
  ["play", "Play", "运行"],
  ["tool", "Tool", "工具"],
  ["panel", "Panel", "面板"],
  ["trash", "Trash", "删除"],
  ["edit", "Edit", "编辑"],
  ["grip", "Grip", "拖动"],
  ["power", "Power", "退出"],
  ["eye", "Eye", "显示"],
  ["eye-off", "EyeOff", "隐藏"],
].map(([id, name, label]) => {
  const exportName = (name + "Icon") as keyof typeof Icons;
  return { id: id!, name: exportName, label: label! };
});
iconDefinitions.push(
  { id: "brand", name: "BrandIcon", label: "产品图标" },
  { id: "wordmark", name: "Wordmark", label: "产品字标" },
);

export const legacyIconIds = [
  "pudding:disclosure-chevron",
  ...iconDefinitions.map((icon) =>
    icon.id === "wordmark"
      ? "pudding:wordmark"
      : "pudding:" + (icon.id === "brand" ? "brand" : icon.id) + "-icon",
  ),
];
