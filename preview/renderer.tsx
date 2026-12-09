import { useId, type CSSProperties, type ReactNode } from "react";
import type { LibraryRenderer, Props, RenderProps, Theme } from "loom-frame";
import {
  Badge,
  Button,
  Checkbox,
  ComposerAction,
  ComposerDeck,
  ComposerField,
  ConfirmDialog,
  Dialog,
  DisclosureChevron,
  EmptyState,
  ExtensionList,
  ExtensionRow,
  FormField,
  IconButton,
  InlineRename,
  MotionSwitch,
  Radio,
  RunningCountBadge,
  ScrollArea,
  SearchField,
  Select,
  SettingRow,
  SettingsScope,
  SlidingTabs,
  Switch,
  TaskCard,
  TextField,
  ThemeSwitch,
  Toast,
  type TaskActions,
  type TaskCardData,
} from "@pudding/ui";
import { CyclicNumberWheel } from "@pudding/ui/controls/CyclicNumberWheel";
import * as Icons from "@pudding/ui/icons";
import "@pudding/ui/styles.css";
import "@pudding/ui/motion.css";
import "./preview.css";
import { ComponentGallery } from "./ComponentGallery";
import { IconLibrary } from "./IconLibrary";
import { GuidePreview } from "./GuidePreview";
import { SchedulingPreview } from "./SchedulingPreview";
import { MessageProvider, useMessage } from "@pudding/ui/overlay/Message";

const str = (p: Props, key: string) => String(p[key] ?? "");
const checked = (p: Props, key: string) => Boolean(p[key]);
const width: CSSProperties = { width: "min(520px, 100%)", minWidth: 0 };
const inside = (children: ReactNode) => <div style={width}>{children}</div>;
// 正式页面使用这些入场容器；保留它们的动效和文字合成上下文。
const animated = (children: ReactNode, kind: "page" | "panel" = "page") => (
  <MotionSwitch viewKey="preview" kind={kind}>
    {children}
  </MotionSwitch>
);
const buttonVariant = (value: string) =>
  value === "primary" || value === "runtime" || value === "subtle"
    ? value
    : "secondary";

function RadioPreview({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled: boolean;
  onChange(value: string): void;
}) {
  const group = useId();
  return (
    <div role="radiogroup" aria-label="选项" className="frame-radio-options">
      {(["first", "second"] as const).map((option, index) => (
        <label key={option}>
          <Radio
            name={group}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
          />
          {index === 0 ? "使用已有路线" : "创建新路线"}
        </label>
      ))}
    </div>
  );
}

function MessagePreview({ tone, content }: { tone: string; content: string }) {
  const message = useMessage();
  return (
    <Button
      variant="primary"
      onClick={() => {
        if (tone === "error") message.error(content);
        else if (tone === "success") message.success(content);
        else message.info(content);
      }}
    >
      显示消息
    </Button>
  );
}

function render({ entry, props: p, onPatch }: RenderProps): ReactNode {
  const id = entry.id.slice("pudding:".length);
  const label = (key = "label") => str(p, key).trim() || str(entry.props, key);
  const change = (key: string) => (value: string | boolean) =>
    onPatch(key, value);
  const field = (composer = false) =>
    composer ? (
      <ComposerField
        aria-label="输入消息"
        value={str(p, "value")}
        placeholder={str(p, "placeholder")}
        disabled={checked(p, "disabled")}
        onChange={(e) => onPatch("value", e.target.value)}
      />
    ) : (
      <TextField
        aria-label="预览输入"
        value={str(p, "value")}
        placeholder={str(p, "placeholder")}
        disabled={checked(p, "disabled")}
        readOnly={checked(p, "readOnly")}
        type={str(p, "type") || "text"}
        onChange={(e) => onPatch("value", e.target.value)}
      />
    );
  switch (id) {
    case "guide":
      return (
        <GuidePreview
          scenario={str(p, "scenario")}
          centered={checked(p, "centered")}
        />
      );
    case "icon-library":
      return (
        <IconLibrary
          size={Math.max(16, Math.min(40, Number(p.size) || 24))}
          mode={
            p.mode === "static" || p.mode === "interactive" ? p.mode : "compare"
          }
          selectedIcon={str(p, "selectedIcon")}
          onSelect={(value) => onPatch("selectedIcon", value)}
        />
      );
    case "component-gallery":
      return <ComponentGallery />;
    case "schedule-time-field":
      return <SchedulingPreview kind="time" props={p} onPatch={onPatch} />;
    case "schedule-date-field":
      return <SchedulingPreview kind="date" props={p} onPatch={onPatch} />;
    case "schedule-editor":
      return <SchedulingPreview kind="editor" props={p} onPatch={onPatch} />;
    case "schedule-card":
      return <SchedulingPreview kind="card" props={p} onPatch={onPatch} />;
    case "button":
      return (
        <Button
          variant={buttonVariant(str(p, "variant"))}
          disabled={checked(p, "disabled")}
          onClick={() => onPatch("clicks", Number(p.clicks ?? 0) + 1)}
        >
          {label("children")}
        </Button>
      );
    case "icon-button":
      return (
        <IconButton
          type="button"
          aria-label={label()}
          title={label()}
          disabled={checked(p, "disabled")}
          onClick={() => onPatch("clicks", Number(p.clicks ?? 0) + 1)}
        >
          <Icons.PlusIcon className="button-icon" />
        </IconButton>
      );
    case "badge":
      return <Badge active={checked(p, "active")}>{str(p, "children")}</Badge>;
    case "running-count-badge":
      return <RunningCountBadge>{Number(p.count) || 1}</RunningCountBadge>;
    case "switch":
      return (
        <Switch
          checked={checked(p, "checked")}
          label={label()}
          disabled={checked(p, "disabled")}
          onChange={change("checked")}
        />
      );
    case "checkbox":
      return (
        <Checkbox
          checked={checked(p, "checked")}
          label={label()}
          disabled={checked(p, "disabled")}
          onChange={change("checked")}
        />
      );
    case "number-wheel": {
      const count = Math.max(1, Math.min(60, Math.trunc(Number(p.count)) || 1));
      const value = Math.max(
        0,
        Math.min(count - 1, Math.trunc(Number(p.value)) || 0),
      );
      return (
        <CyclicNumberWheel
          count={count}
          value={value}
          label={label()}
          onChange={(step) => onPatch("value", step)}
        />
      );
    }
    case "radio":
      return (
        <RadioPreview
          value={str(p, "value")}
          disabled={checked(p, "disabled")}
          onChange={change("value")}
        />
      );
    case "text-field":
      return inside(field());
    case "textarea":
      return inside(
        <TextField
          multiline
          aria-label="配置内容"
          value={str(p, "value")}
          placeholder={str(p, "placeholder")}
          disabled={checked(p, "disabled")}
          onChange={(e) => onPatch("value", e.target.value)}
        />,
      );
    case "select": {
      const options = Array.isArray(p.options)
        ? p.options.map((value) => {
            const item =
              value && typeof value === "object" && !Array.isArray(value)
                ? value
                : {};
            return {
              value: String(item.value ?? ""),
              label: String(item.label ?? ""),
              ...(item.description
                ? { description: String(item.description) }
                : {}),
            };
          })
        : [];
      return inside(
        <Select
          value={str(p, "value")}
          label={label()}
          placeholder={str(p, "placeholder")}
          options={options}
          disabled={checked(p, "disabled")}
          onChange={change("value")}
        />,
      );
    }
    case "search-field":
      return inside(
        <SearchField
          aria-label="搜索组件"
          value={str(p, "value")}
          placeholder={str(p, "placeholder")}
          compact={checked(p, "compact")}
          disabled={checked(p, "disabled")}
          onChange={(e) => onPatch("value", e.target.value)}
        />,
      );
    case "inline-rename":
      return inside(
        <InlineRename
          value={str(p, "value")}
          label={label()}
          onChange={change("value")}
          onSubmit={() => onPatch("outcome", "已提交")}
          onCancel={() => onPatch("outcome", "已取消")}
        />,
      );
    case "sliding-tabs": {
      const items = Array.isArray(p.items)
        ? p.items.map((value) => {
            const item =
              value && typeof value === "object" && !Array.isArray(value)
                ? value
                : {};
            return { id: String(item.id ?? ""), name: String(item.name ?? "") };
          })
        : [];
      return inside(
        <SlidingTabs
          ariaLabel="设置分类"
          value={str(p, "value")}
          items={items}
          onChange={change("value")}
        />,
      );
    }
    case "theme-switch":
      return (
        <SettingsScope style={{ width: 140 }}>
          {animated(
            <ThemeSwitch
              theme={p.theme === "dark" ? "dark" : "light"}
              onChange={(value) => onPatch("theme", value)}
            />,
          )}
        </SettingsScope>
      );
    case "settings-scope":
      return inside(
        <SettingsScope>
          <SettingRow label="主题">
            <ThemeSwitch
              theme={p.theme === "dark" ? "dark" : "light"}
              onChange={(value) => onPatch("theme", value)}
            />
          </SettingRow>
          <SettingRow label="启用扩展">
            <Switch
              label="启用扩展"
              checked={checked(p, "checked")}
              onChange={change("checked")}
            />
          </SettingRow>
        </SettingsScope>,
      );
    case "disclosure-chevron":
      return <DisclosureChevron expanded={checked(p, "expanded")} />;
    case "form-field":
      return inside(
        <div className="form-section">
          <FormField label={str(p, "label")}>{field()}</FormField>
        </div>,
      );
    case "scroll-area":
      return inside(
        <ScrollArea
          className="frame-scroll-area"
          tabIndex={0}
          role="region"
          aria-label="设置"
        >
          <div className="frame-scroll-content">
            {[
              ["notifications", "桌面通知"],
              ["reminders", "任务提醒"],
              ["updates", "自动下载更新"],
              ["tray", "显示托盘图标"],
              ["memory", "启用记忆"],
            ].map(([key, title]) => (
              <SettingRow key={key} label={title}>
                <Switch
                  label={title}
                  checked={checked(p, key)}
                  onChange={change(key)}
                />
              </SettingRow>
            ))}
          </div>
        </ScrollArea>,
      );
    case "setting-row":
      return inside(
        <SettingRow
          label={label()}
          hint={str(p, "hint")}
          compact={checked(p, "compact")}
        >
          <Switch
            label={label()}
            checked={checked(p, "checked")}
            onChange={change("checked")}
          />
        </SettingRow>,
      );
    case "empty-state":
      return inside(
        <EmptyState
          icon={<Icons.HistoryIcon />}
          title={str(p, "title")}
          description={str(p, "description")}
        >
          {p.action && (
            <Button
              onClick={() => onPatch("clicks", Number(p.clicks ?? 0) + 1)}
            >
              {str(p, "action")}
            </Button>
          )}
        </EmptyState>,
      );
    case "dialog":
      return (
        <>
          <Button onClick={() => onPatch("open", true)}>打开弹窗</Button>
          <Dialog
            open={checked(p, "open")}
            compact={checked(p, "compact")}
            title={str(p, "title")}
            subtitle={str(p, "subtitle")}
            onClose={() => onPatch("open", false)}
            footer={
              <>
                <Button variant="subtle" onClick={() => onPatch("open", false)}>
                  取消
                </Button>
                <Button
                  variant="primary"
                  onClick={() => onPatch("open", false)}
                >
                  保存
                </Button>
              </>
            }
          >
            <p>{str(p, "content")}</p>
          </Dialog>
        </>
      );
    case "confirm-dialog":
      return (
        <>
          <Button onClick={() => onPatch("open", true)}>打开确认弹窗</Button>
          <ConfirmDialog
            open={checked(p, "open")}
            title={str(p, "title")}
            confirmLabel={str(p, "confirmLabel")}
            busy={checked(p, "busy")}
            onClose={() => onPatch("open", false)}
            onConfirm={() => {
              onPatch("confirmed", true);
              onPatch("open", false);
            }}
          >
            <p>{str(p, "content")}</p>
          </ConfirmDialog>
        </>
      );
    case "message":
      return (
        <MessagePreview tone={str(p, "tone")} content={str(p, "content")} />
      );
    case "toast":
      return (
        <>
          <Button onClick={() => onPatch("visible", true)}>显示提示</Button>
          <Toast
            open={checked(p, "visible")}
            message={str(p, "message")}
            duration={Number(p.duration) || 0}
            onDismiss={() => onPatch("visible", false)}
            {...(p.action
              ? {
                  action: {
                    label: str(p, "action"),
                    onAction: () => onPatch("clicked", true),
                  },
                }
              : {})}
          />
        </>
      );
    case "extension-row":
      return inside(
        animated(
          <ExtensionList>
            <ExtensionRow
              name={label("name")}
              meta={str(p, "meta")}
              description={str(p, "description")}
              flag={str(p, "flag")}
              enabled={checked(p, "enabled")}
              disabled={checked(p, "disabled")}
              onOpen={() => onPatch("opened", true)}
              onChange={change("enabled")}
            />
          </ExtensionList>,
          "panel",
        ),
      );
    case "extension-list":
      return inside(
        <ExtensionList>
          <ExtensionRow
            name="create-shortcut"
            meta="内置"
            description="将已有配置保存为快捷任务。"
            enabled={checked(p, "enabled")}
            onOpen={() => onPatch("enabled", !checked(p, "enabled"))}
            onChange={change("enabled")}
          />
          <ExtensionRow
            name="route-helper"
            meta="本机"
            description="整理路线与任务配置。"
            enabled={false}
            onOpen={() => onPatch("enabled", false)}
            onChange={change("enabled")}
          />
        </ExtensionList>,
      );
    case "task-card": {
      const task: TaskCardData = {
        id: "preview",
        name: label("name"),
        description: str(p, "description"),
        pinned: checked(p, "pinned"),
        state: str(p, "state"),
        stateLabel:
          p.state === "unavailable" ? "暂不可用" : "可运行 · 尚未实机验证",
        actionLabel: p.state === "unavailable" ? "连接应用" : "运行",
        runnable: p.state === "readyUnverified",
        zeroToken: true,
        sourceDeleted: false,
        issue: str(p, "issue"),
        shortcut: { applicationName: "BetterGI", targetName: "采集路线组" },
      };
      const actions: TaskActions = {
        run: () => {
          onPatch("running", true);
          onPatch("lastAction", "运行");
        },
        stop: () => {
          onPatch("running", false);
          onPatch("lastAction", "停止");
        },
        pin: (_, value) => onPatch("pinned", value),
        rename: () => onPatch("lastAction", "重命名"),
        remove: () => onPatch("lastAction", "删除"),
        connect: () => onPatch("lastAction", "连接应用"),
        open: () => onPatch("lastAction", "打开"),
      };
      return inside(
        animated(
          <TaskCard
            task={task}
            actions={actions}
            busy={checked(p, "busy")}
            showDescription={checked(p, "showDescription")}
            running={checked(p, "running")}
            activeRun={
              checked(p, "running") ? { state: "executing" } : undefined
            }
          />,
        ),
      );
    }
    case "composer-field":
      return inside(field(true));
    case "composer-deck": {
      const hasDraft = Boolean(str(p, "value").trim());
      const stop = checked(p, "submitted") && !hasDraft;
      return inside(
        <ComposerDeck>
          {field(true)}
          <div className="frame-composer-actions">
            <IconButton
              className="sd-composer-leading-action"
              aria-label="插入快捷任务命令"
              title="插入快捷任务命令"
              onClick={() => onPatch("value", "创建快捷任务")}
            >
              <Icons.PlusIcon className="button-icon" />
            </IconButton>
            <ComposerAction
              action={stop ? "stop" : "send"}
              aria-label={stop ? "停止任务" : "发送"}
              disabled={!stop && !hasDraft}
              onClick={() => {
                if (!stop) onPatch("value", "");
                onPatch("submitted", !stop);
              }}
            />
          </div>
        </ComposerDeck>,
      );
    }
    case "composer-action": {
      const stop = p.variant === "stop";
      return (
        <ComposerAction
          action={stop ? "stop" : "send"}
          aria-label={stop ? "停止任务" : "发送"}
          disabled={checked(p, "disabled")}
          pending={checked(p, "pending")}
          onClick={() => onPatch("variant", stop ? "send" : "stop")}
        />
      );
    }
    case "motion-switch":
      return inside(
        <MotionSwitch
          viewKey={str(p, "viewKey")}
          kind={p.kind === "page" ? "page" : "panel"}
        >
          <div className="notice">{str(p, "content")}</div>
        </MotionSwitch>,
      );
    case "brand-icon":
      return <Icons.BrandIcon />;
    case "wordmark":
      return <Icons.Wordmark />;
    default: {
      const Icon = Icons[entry.name as keyof typeof Icons];
      if (Icon) return <Icon className="button-icon" />;
      throw new Error("尚未接入组件：" + entry.id);
    }
  }
}

let previous: string[] = [];
function applyTheme(theme: Theme, tokens: Record<string, string>) {
  const root = document.documentElement;
  // 独立深色链接先用库的深色变量，防止工作台的默认浅色在首次同步前露出。
  if (
    !root.hasAttribute("data-pudding-preview-ready") &&
    root.dataset.puddingPreview === "dark" &&
    theme.mode !== "dark"
  ) {
    root.dataset.theme = "dark";
    root.dataset.puddingPreviewReady = "";
    return;
  }
  for (const name of previous) root.style.removeProperty(name);
  root.dataset.theme = theme.mode;
  // 不同语义颜色分别保留；强调色只对应品牌金色。
  const values: Record<string, string> = {
    "--surface": theme.surface,
    "--text": theme.text,
    "--muted": theme.muted,
    "--border": theme.border,
    "--gold": theme.accent,
    "--radius": `${theme.radius}px`,
    "--radius-sm": `${theme.radius * 0.75}px`,
    "--layout-radius": `${theme.radius * 2}px`,
    "--font-body": `${theme.fontSize}px`,
    "--motion-fast": `${theme.motion / 2}ms`,
    "--motion-base": `${theme.motion}ms`,
    "--motion-slow": `${(theme.motion * 4) / 3}ms`,
    "--border-width": `${theme.borderWidth}px`,
    ...(theme.shadow === "none" ? { "--shadow": "none" } : {}),
    ...tokens,
  };
  for (const [name, value] of Object.entries(values))
    root.style.setProperty(name, value);
  previous = Object.keys(values);
  root.dataset.puddingPreviewReady = "";
}

export const renderer: LibraryRenderer = {
  render: (props) => (
    <MessageProvider key={props.entry.id}>{render(props)}</MessageProvider>
  ),
  applyTheme,
  renderScene: (props) => (
    <div className="frame-scene">
      <header>
        <Icons.Wordmark />
        <h1>{props.entry.label}</h1>
        <p>与主程序共用 @pudding/ui；以下操作仅修改预览参数。</p>
      </header>
      <section>
        <MessageProvider key={props.entry.id}>{render(props)}</MessageProvider>
      </section>
    </div>
  ),
};
