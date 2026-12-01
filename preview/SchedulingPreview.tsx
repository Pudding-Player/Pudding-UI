import { useMemo, useState } from "react";
import type { Props, RenderProps } from "loom-frame";
import {
  Button,
  ScheduleDateField,
  ScheduleEditor,
  ScheduleTimeField,
  Toast,
} from "@pudding/ui";
import { MessageHost } from "@pudding/ui/overlay/Message";
import type {
  ScheduleAction,
  ScheduleInput,
  ScheduleTrigger,
  ScheduleValue,
} from "@pudding/ui/scheduling/types";
import { ScheduleCard } from "@pudding/ui/scheduling/ScheduleCard";
import { ScheduleMenu } from "@pudding/ui/scheduling/ScheduleMenu";

const actions: ScheduleAction<string>[] = [
  {
    id: "route",
    title: "采集路线",
    content: "运行已保存的采集路线。",
    binding: "route",
    available: true,
  },
  {
    id: "daily",
    title: "每日任务",
    content: "完成每日配置的快捷任务。",
    binding: "daily",
    available: true,
  },
  {
    id: "long",
    title: "采集结束后整理背包并领取当天已完成任务的奖励",
    content: "按保存顺序执行多个组项，长名称仍保留完整操作区域。",
    binding: "long",
    available: true,
  },
];
const defaults: ScheduleAction<string>[] = [
  {
    id: "close",
    title: "关闭运行软件",
    content: "执行列表中的最后一个步骤。",
    binding: "close",
    available: true,
  },
];
const loadActions = async (
  query: string,
  _offset: number,
  category: "shortcuts" | "defaults",
) => ({
  items: (category === "defaults" ? defaults : actions).filter((action) =>
    `${action.title} ${action.content}`.includes(query),
  ),
  nextOffset: null,
});

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
function triggerFor(mode: string): ScheduleTrigger {
  if (mode === "once")
    return { kind: "once", at: new Date(Date.now() + 86400_000).toISOString() };
  if (mode === "weekly")
    return { kind: "weekly", weekdays: [1, 3, 5], localTimes: ["09:30"] };
  if (mode === "monthly")
    return {
      kind: "monthly",
      daysOfMonth: [1, 15],
      lastDayOfMonth: false,
      localTimes: ["09:30"],
    };
  return { kind: "daily", localTimes: ["09:30"] };
}

export function ScheduleCardDemo({ onEdit }: { onEdit?(): void }) {
  const [enabled, setEnabled] = useState(true);
  const [menu, setMenu] = useState(false);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <>
      <ScheduleCard
        title="每日采集"
        description="采集路线 → 每日任务"
        trigger={triggerFor("daily")}
        enabled={enabled}
        onEnabledChange={setEnabled}
        onContextMenu={(event) => {
          event.preventDefault();
          setPoint({ x: event.clientX, y: event.clientY });
          setMenu(true);
        }}
      >
        <ScheduleMenu
          open={menu}
          point={point}
          label="每日采集 的更多操作"
          onClose={() => setMenu(false)}
          onToggle={() => {
            setPoint(null);
            setMenu(!menu);
          }}
        >
          <button
            role="menuitem"
            onClick={() => {
              setMenu(false);
              if (onEdit) onEdit();
              else setEditing(true);
            }}
          >
            编辑
          </button>
          <button
            role="menuitem"
            onClick={() => {
              setMenu(false);
              setNotice("已演示立即运行操作");
            }}
          >
            立即运行
          </button>
          <button
            role="menuitem"
            onClick={() => {
              setMenu(false);
              setNotice("已演示删除操作");
            }}
          >
            删除
          </button>
        </ScheduleMenu>
      </ScheduleCard>
      {!onEdit && (
        <ScheduleEditorDemo open={editing} onClose={() => setEditing(false)} />
      )}
      {notice && <Toast message={notice} onDismiss={() => setNotice("")} />}
    </>
  );
}

/** 仅注入演示任务和保存回调，使用主程序同一份编辑器。 */
export function ScheduleEditorDemo({
  open,
  onClose,
  mode = "daily",
  entryCount = 2,
  editing = true,
}: {
  open: boolean;
  onClose(): void;
  mode?: string;
  entryCount?: number;
  editing?: boolean;
}) {
  const [saved, setSaved] = useState<ScheduleInput<string> | null>(null);
  const value = useMemo<ScheduleValue<string>>(
    () => ({
      name: "每日采集",
      trigger: triggerFor(mode),
      entries: actions.slice(0, entryCount).map((action) => ({
        entryId: action.id,
        title: action.title,
        binding: action.binding,
      })),
    }),
    [mode, entryCount],
  );
  return (
    <>
      <ScheduleEditor
        key={`${mode}:${entryCount}:${editing}`}
        open={open}
        schedule={editing ? value : null}
        loadActions={loadActions}
        onClose={onClose}
        onSave={async (input) => setSaved(input)}
      />
      <MessageHost />
      {saved && (
        <Toast
          message={`已保存「${saved.name}」`}
          onDismiss={() => setSaved(null)}
        />
      )}
    </>
  );
}

export function SchedulingPreview({
  kind,
  props,
  onPatch,
}: {
  kind: "time" | "date" | "editor" | "card";
  props: Props;
  onPatch: RenderProps["onPatch"];
}) {
  if (kind === "card")
    return (
      <div style={{ width: "min(720px, 100%)" }}>
        <ScheduleCardDemo />
      </div>
    );
  if (kind === "editor")
    return (
      <>
        <Button variant="primary" onClick={() => onPatch("open", true)}>
          打开定时任务编辑器
        </Button>
        <ScheduleEditorDemo
          open={Boolean(props.open)}
          onClose={() => onPatch("open", false)}
          mode={String(props.mode ?? "daily")}
          entryCount={Number(props.entryCount ?? 2)}
          editing={Boolean(props.editing)}
        />
      </>
    );
  return (
    <>
      <div style={{ width: "min(360px, 100%)" }}>
        {kind === "time" ? (
          <ScheduleTimeField
            index={0}
            value={String(props.value ?? "09:30")}
            onChange={(value) => onPatch("value", value)}
          />
        ) : (
          <ScheduleDateField
            value={String(props.value ?? today())}
            min={String(props.min ?? "1601-01-01")}
            fallback={today()}
            onChange={(value) => onPatch("value", value)}
          />
        )}
      </div>
      <MessageHost />
    </>
  );
}
