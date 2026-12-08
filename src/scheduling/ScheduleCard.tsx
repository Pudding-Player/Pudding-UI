import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Switch } from "../controls/Switch";
import { scheduleText, scheduleTime, type ScheduleTrigger } from "./types";
import "./scheduling.css";

/** 列表项保持受控，执行、开关和更多操作由消费方提供。 */
export function ScheduleCard({
  title,
  description,
  trigger,
  enabled,
  busy = false,
  onEnabledChange,
  children,
  className,
  ...attributes
}: Omit<ComponentPropsWithoutRef<"div">, "title" | "onChange" | "children"> & {
  title: string;
  description?: string | undefined;
  trigger: ScheduleTrigger;
  enabled: boolean;
  busy?: boolean;
  onEnabledChange(value: boolean): void;
  children?: ReactNode;
}) {
  const scheduleTitle = scheduleText(title) || "定时任务";
  const summary = description && scheduleText(description);
  return (
    <div
      {...attributes}
      className={`schedule-row list-item${className ? ` ${className}` : ""}`}
      data-busy={busy || undefined}
      data-list-surface="true"
    >
      <div className="schedule-row-main">
        <span className="schedule-row-title" title={scheduleTitle}>
          {scheduleTitle}
        </span>
        {summary && <p title={summary}>{summary}</p>}
        <span className="schedule-row-time">{scheduleTime(trigger)}</span>
      </div>
      <Switch
        checked={enabled}
        label={`${scheduleTitle} 定时执行`}
        disabled={busy}
        onChange={onEnabledChange}
      />
      {children}
    </div>
  );
}
