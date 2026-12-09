import { useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  ComposerAction,
  ComposerDeck,
  ComposerField,
  Dialog,
  EmptyState,
  ExtensionList,
  ExtensionRow,
  FormField,
  IconButton,
  Radio,
  RunningCountBadge,
  SearchField,
  Select,
  SettingRow,
  SlidingTabs,
  Switch,
  TaskCard,
  TextField,
  Toast,
  ScheduleDateField,
  ScheduleTimeField,
} from "@pudding/ui";
import {
  HistoryIcon,
  PlayIcon,
  PlusIcon,
  SettingsIcon,
} from "@pudding/ui/icons";
import "./component-gallery.css";
import { ScheduleEditorDemo, ScheduleCardDemo } from "./SchedulingPreview";

/** Live composition of the same controls consumed by the desktop application. */
export function ComponentGallery() {
  const [enabled, setEnabled] = useState(true);
  const [checked, setChecked] = useState(true);
  const [routeEnabled, setRouteEnabled] = useState(true);
  const [historyEnabled, setHistoryEnabled] = useState(true);
  const [notify, setNotify] = useState(true);
  const [choice, setChoice] = useState("saved");
  const [tab, setTab] = useState("saved");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("每日采集");
  const [software, setSoftware] = useState("bgi");
  const [message, setMessage] = useState("");
  const [composerRunning, setComposerRunning] = useState(false);
  const stopComposer = composerRunning && !message.trim();
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("2026-12-01");
  const [scheduleTime, setScheduleTime] = useState("09:30");
  return (
    <div className="component-gallery">
      <section aria-label="操作按钮">
        <h2>操作按钮</h2>
        <div className="gallery-row">
          <Button variant="primary" onClick={() => setToast(true)}>
            继续
          </Button>
          <Button variant="secondary" onClick={() => setDialog(true)}>
            编辑配置
          </Button>
          <Button variant="runtime" onClick={() => setToast(true)}>
            <PlayIcon className="button-icon" />
            运行
          </Button>
          <Button variant="subtle" onClick={() => setToast(true)}>
            取消
          </Button>
          <Button variant="primary" disabled>
            处理中
          </Button>
          <IconButton aria-label="添加" onClick={() => setDialog(true)}>
            <PlusIcon className="button-icon" />
          </IconButton>
          <IconButton aria-label="设置" onClick={() => setDialog(true)}>
            <SettingsIcon className="button-icon" />
          </IconButton>
        </div>
      </section>
      <section aria-label="选择控件">
        <h2>选择控件</h2>
        <div className="gallery-row">
          <Switch label="启用" checked={enabled} onChange={setEnabled} />
          <Switch label="关闭" checked={false} onChange={setEnabled} disabled />
          <Checkbox
            label="保存为默认配置"
            checked={checked}
            onChange={setChecked}
          />
          <div className="gallery-row" role="radiogroup" aria-label="任务来源">
            <label className="gallery-choice">
              <Radio
                name="gallery-source"
                checked={choice === "saved"}
                onChange={() => setChoice("saved")}
              />
              已有任务
            </label>
            <label className="gallery-choice">
              <Radio
                name="gallery-source"
                checked={choice === "new"}
                onChange={() => setChoice("new")}
              />
              新建任务
            </label>
          </div>
          <Badge>BetterGI</Badge>
          <RunningCountBadge>3</RunningCountBadge>
        </div>
      </section>
      <section aria-label="表单与导航">
        <h2>表单与导航</h2>
        <div className="gallery-toolbar">
          <SlidingTabs
            ariaLabel="任务分类"
            value={tab}
            onChange={setTab}
            items={[
              { id: "saved", name: "已保存任务" },
              { id: "history", name: "运行记录" },
            ]}
          />
          <SearchField
            aria-label="搜索任务"
            placeholder="搜索任务"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="gallery-fields">
          <FormField label="任务名称">
            <TextField
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </FormField>
          <FormField label="运行软件">
            <Select
              label="运行软件"
              value={software}
              onChange={setSoftware}
              options={[
                { value: "bgi", label: "BetterGI" },
                { value: "none", label: "未绑定" },
              ]}
            />
          </FormField>
        </div>
      </section>
      <section aria-label="列表与空状态">
        <h2>列表与空状态</h2>
        <ExtensionList>
          <ExtensionRow
            name="路线助手"
            meta="内置"
            description="整理路线与快捷任务配置。"
            enabled={routeEnabled}
            onChange={setRouteEnabled}
            onOpen={() => setDialog(true)}
          />
          <ExtensionRow
            name="任务记录"
            meta="本机"
            description="保留最近一次任务的执行结果与日志。"
            enabled={historyEnabled}
            onChange={setHistoryEnabled}
            onOpen={() => setDialog(true)}
          />
        </ExtensionList>
        <SettingRow label="任务完成后通知">
          <Switch label="任务通知" checked={notify} onChange={setNotify} />
        </SettingRow>
        <TaskCard
          task={{
            id: "gallery-task",
            name: name || "每日采集",
            description: "运行已保存的采集路线。",
            pinned: false,
            state: "readyUnverified",
            stateLabel: "",
            actionLabel: "运行",
            runnable: true,
            zeroToken: true,
            sourceDeleted: false,
            shortcut: { applicationName: "BetterGI", targetName: "采集路线组" },
          }}
          actions={{
            run: () => setToast(true),
            stop: () => setToast(true),
            pin: () => setToast(true),
            rename: () => setDialog(true),
            remove: () => setToast(true),
            connect: () => setToast(true),
            open: () => setDialog(true),
          }}
        />
        <div className="gallery-empty">
          <EmptyState icon={<HistoryIcon />} title="还没有运行记录">
            <Button variant="primary" onClick={() => setToast(true)}>
              运行任务
            </Button>
          </EmptyState>
        </div>
      </section>
      <section aria-label="对话输入">
        <h2>对话输入</h2>
        <ComposerDeck>
          <ComposerField
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="告诉我你想完成什么"
          />
          <div className="gallery-composer-actions">
            <IconButton
              className="sd-composer-leading-action"
              aria-label="选择任务"
              title="选择任务"
              onClick={() => setDialog(true)}
            >
              <PlusIcon className="button-icon" />
            </IconButton>
            <ComposerAction
              action={stopComposer ? "stop" : "send"}
              aria-label={stopComposer ? "停止任务" : "发送"}
              disabled={!stopComposer && !message.trim()}
              onClick={() => {
                if (!stopComposer) setMessage("");
                setComposerRunning(!stopComposer);
              }}
            />
          </div>
        </ComposerDeck>
      </section>
      <section aria-label="日期与定时任务">
        <h2>日期与定时任务</h2>
        <div className="gallery-fields">
          <FormField label="执行日期">
            <ScheduleDateField
              value={scheduleDate}
              min="1601-01-01"
              onChange={setScheduleDate}
            />
          </FormField>
          <FormField label="执行时刻">
            <ScheduleTimeField
              index={0}
              value={scheduleTime}
              onChange={setScheduleTime}
            />
          </FormField>
        </div>
        <ScheduleCardDemo onEdit={() => setScheduleOpen(true)} />
        <Button variant="secondary" onClick={() => setScheduleOpen(true)}>
          编辑定时任务
        </Button>
      </section>
      <ScheduleEditorDemo
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
      />
      <Dialog
        compact
        open={dialog}
        onClose={() => setDialog(false)}
        title="编辑任务"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDialog(false);
                setToast(true);
              }}
            >
              保存
            </Button>
          </>
        }
      >
        <div className="form-section">
          <FormField label="任务名称">
            <TextField
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </FormField>
          <Checkbox
            label="保存为默认配置"
            checked={checked}
            onChange={setChecked}
          />
        </div>
      </Dialog>
      {toast && (
        <Toast
          message="已更新预览"
          duration={2200}
          onDismiss={() => setToast(false)}
        />
      )}
    </div>
  );
}
