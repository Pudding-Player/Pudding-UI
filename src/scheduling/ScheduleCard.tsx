import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Switch } from "../controls/Switch";
import { scheduleTime, type ScheduleTrigger } from "./types";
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
  return (
    <div
      {...attributes}
      className={`schedule-row list-item${className ? ` ${className}` : ""}`}
      data-busy={busy || undefined}
      data-list-surface="true"
    >
      <div className="schedule-row-main">
        <span className="schedule-row-title">{title}</span>
        {description && <p title={description}>{description}</p>}
        <span className="schedule-row-time">{scheduleTime(trigger)}</span>
      </div>
      <Switch
        checked={enabled}
        label={`${title} 定时执行`}
        disabled={busy}
        onChange={onEnabledChange}
      />
      {children}
    </div>
  );
}
