export type ScheduleTrigger =
  | { kind: "once"; at: string }
  | {
      kind: "daily";
      localTimes: string[];
      intervalDays?: number;
      startDate?: string;
    }
  | { kind: "weekly"; weekdays: number[]; localTimes: string[] }
  | {
      kind: "monthly";
      daysOfMonth: number[];
      lastDayOfMonth: boolean;
      localTimes: string[];
    };
export interface ScheduleAction<Binding> {
  id: string;
  title: string;
  content: string;
  binding: Binding;
  available: boolean;
  issue?: string | null;
}
export interface ScheduleEntry<Binding> {
  entryId: string;
  title: string;
  binding: Binding;
}
export interface ScheduleValue<Binding> {
  name: string;
  trigger: ScheduleTrigger;
  entries: ScheduleEntry<Binding>[];
}
export interface ScheduleInput<Binding> {
  name: string;
  trigger: ScheduleTrigger;
  entries: { entryId?: string; binding: Binding }[];
}

const week = ["一", "二", "三", "四", "五", "六", "日"];
export function scheduleTime(trigger: ScheduleTrigger) {
  if (trigger.kind === "once")
    return new Date(trigger.at).toLocaleString("zh-CN", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  const prefix =
    trigger.kind === "daily"
      ? (trigger.intervalDays ?? 1) > 1
        ? `每 ${trigger.intervalDays} 天`
        : "每天"
      : trigger.kind === "weekly"
        ? `每周${trigger.weekdays.map((day) => week[day - 1]).join("、")}`
        : `每月${[...trigger.daysOfMonth.map((day) => `${day}日`), ...(trigger.lastDayOfMonth ? ["月末"] : [])].join("、")}`;
  return `${prefix} ${trigger.localTimes.join("、")}${trigger.kind === "daily" && trigger.startDate ? ` · ${trigger.startDate.replaceAll("-", "/")} 起` : ""}`;
}
