import { useId, useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  EmptyState,
  FormField,
  Guide,
  Select,
  TextField,
  Toast,
  type GuideStep,
} from "@pudding/ui";
import { HistoryIcon } from "@pudding/ui/icons";
import "./guide-preview.css";

/** 使用真实组件构成隔离表单；所有编辑和保存仅作用于本预览。 */
export function GuidePreview({
  scenario = "normal",
  centered = false,
}: {
  scenario?: string;
  centered?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [name, setName] = useState("每日采集");
  const [software, setSoftware] = useState("bgi");
  const [selection, setSelection] = useState(["采集路线组"]);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState("");
  const groups =
    scenario === "empty" && !added
      ? []
      : scenario === "long"
        ? [
            "枫丹与纳塔的每日晶蝶采集路线，以及任务完成后的自动返回与记录整理",
            "圣遗物整理与每日委托奖励领取",
            "采集路线组",
          ]
        : scenario === "single"
          ? ["采集路线组"]
          : ["采集路线组", "每日委托"];
  const steps = useMemo<GuideStep[]>(
    () => [
      {
        id: "name",
        element: () => document.getElementById(`${id}-name`)!,
        title: "给任务起个名字",
        description: "用容易辨认的名称保存常用操作，下次就能直接找到它。",
        side: "bottom",
      },
      {
        id: "software",
        element: () => document.getElementById(`${id}-software`)!,
        title: "选择运行软件",
        description: "这个任务将交给所选软件执行。这里先选择 BetterGI。",
        side: "bottom",
      },
      {
        id: "groups",
        element: () => document.getElementById(`${id}-groups`)!,
        title: "选择配置组",
        description:
          scenario === "empty"
            ? "还没有配置组。关闭引导后，可以添加示例配置组，再选择需要保存的内容。"
            : scenario === "long"
              ? "可以选择一个或多个配置组。较长的组名会完整换行；保存前核对所选内容，避免漏掉需要执行的操作。引导关闭后，仍可继续调整名称、运行软件与配置组。"
              : "勾选需要封装的配置组。多个配置组会一起保存在这个快捷任务中。",
        side: "right",
      },
      {
        id: "save",
        ...(centered
          ? {}
          : { element: () => document.getElementById(`${id}-save`)! }),
        title: "保存快捷任务",
        description:
          "确认内容后保存。这个示例只更新当前预览，不会启动软件或执行任务。",
        side: "top",
        align: "end",
      },
    ],
    [id, scenario, centered],
  );
  const hintSteps: GuideStep[] = [
    {
      ...steps[3]!,
      id: "hint",
      title: "下次直接运行",
      description: "保存后可以从快捷任务中再次使用这组操作，无需重复选择。",
    },
  ];

  return (
    <div className="guide-preview">
      <div className="guide-preview-toolbar">
        <h2>用户引导</h2>
        <div className="guide-preview-buttons">
          <Button
            variant="secondary"
            onClick={() => {
              setResult("");
              setHint(true);
            }}
          >
            单点提示
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setResult("");
              setOpen(true);
            }}
          >
            开始引导
          </Button>
        </div>
      </div>
      <section className="guide-preview-form" aria-label="快捷任务示例">
        <header>
          <h3>新建快捷任务</h3>
          <p>保存常用操作，下次直接运行。</p>
        </header>
        <div className="guide-preview-fields">
          <div id={`${id}-name`}>
            <FormField label="任务名称">
              <TextField
                value={name}
                placeholder="输入任务名称"
                onChange={(event) => setName(event.target.value)}
              />
            </FormField>
          </div>
          <div id={`${id}-software`}>
            <FormField label="运行软件">
              <Select
                label="运行软件"
                value={software}
                options={[{ value: "bgi", label: "BetterGI" }]}
                onChange={setSoftware}
              />
            </FormField>
          </div>
        </div>
        <div id={`${id}-groups`} className="guide-preview-groups">
          <h4>配置组</h4>
          {groups.length ? (
            <div className="guide-preview-group-list">
              {groups.map((group) => (
                <Checkbox
                  key={group}
                  label={group}
                  checked={selection.includes(group)}
                  onChange={(checked) =>
                    setSelection((previous) =>
                      checked
                        ? [...previous, group]
                        : previous.filter((value) => value !== group),
                    )
                  }
                />
              ))}
            </div>
          ) : (
            <div className="guide-preview-empty">
              <EmptyState icon={<HistoryIcon />} title="还没有配置组">
                <Button variant="secondary" onClick={() => setAdded(true)}>
                  添加示例配置组
                </Button>
              </EmptyState>
            </div>
          )}
        </div>
        <footer>
          <Button
            id={`${id}-save`}
            variant="primary"
            disabled={
              !name.trim() || !groups.some((group) => selection.includes(group))
            }
            onClick={() => setSaved(true)}
          >
            保存任务
          </Button>
        </footer>
      </section>
      <p className="guide-preview-result" role="status">
        {result}
      </p>
      <Guide
        open={open}
        steps={steps}
        onClose={(reason) => {
          setOpen(false);
          setResult(
            reason === "complete"
              ? "引导已完成，可以继续编辑示例。"
              : "已退出引导，可以随时重新开始。",
          );
        }}
      />
      <Guide
        open={hint}
        steps={hintSteps}
        labels={{ done: "知道了" }}
        onClose={() => setHint(false)}
      />
      {saved && (
        <Toast message="已保存到当前预览" onDismiss={() => setSaved(false)} />
      )}
    </div>
  );
}
