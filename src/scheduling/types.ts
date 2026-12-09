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
const scheduleTextBreaks = /(?:\s+[-–—－]\s+|[.．。｡·•‧∙⋅·・･…⋯⋮⋰⋱●○◦、→]+)+/u;

/** 定时配置文字共用横线连接，兼容已有名称里的旧分隔符。 */
export function scheduleText(...parts: string[]) {
  return parts
    .flatMap((part) => part.split(scheduleTextBreaks))
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" - ");
}

export function scheduleName(...parts: string[]) {
  return scheduleText(...parts)
    .slice(0, 80)
    .trimEnd()
    .replace(/ -$/u, "");
}

export function scheduleDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function scheduleTime(trigger: ScheduleTrigger) {
  if (trigger.kind === "once") {
    const at = new Date(trigger.at);
    if (!Number.isFinite(at.getTime())) return at.toLocaleDateString("zh-CN");
    const time = at.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return scheduleText(scheduleDate(at), time);
  }

  let recurrence: string[];
  switch (trigger.kind) {
    case "daily": {
      const interval = trigger.intervalDays ?? 1;
      if (trigger.startDate) {
        const start = trigger.startDate.replaceAll("/", "-");
        recurrence = [`${start}起每${interval}天`];
      } else {
        recurrence = [interval > 1 ? `每${interval}天` : "每天"];
      }
      break;
    }
    case "weekly":
      recurrence = trigger.weekdays.map((day) => `每周${week[day - 1]}`);
      break;
    case "monthly":
      recurrence = trigger.daysOfMonth.map((day) => `每月${day}日`);
      if (trigger.lastDayOfMonth) recurrence.push("每月末");
      break;
  }
  return scheduleText(...recurrence, ...trigger.localTimes);
}
