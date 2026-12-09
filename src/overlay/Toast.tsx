import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, IconButton } from "../Button";
import { AlertIcon, CheckIcon, CloseIcon } from "../icons";
import { useT } from "../i18n";
import { usePresence } from "../motion";
import "./Toast.css";

export type ToastTone = "info" | "success" | "error";
export type ToastAction = { label: string; onAction(): void };

/** 脱离页面布局，在弹窗上方显示。关闭时保留最后一条内容直至退场完成。 */
export function Toast({
  message,
  onDismiss,
  open = true,
  duration = 4000,
  action,
  tone = "info",
  revision,
  announce = true,
}: {
  message: string;
  onDismiss(): void;
  open?: boolean;
  duration?: number;
  action?: ToastAction;
  tone?: ToastTone;
  revision?: number;
  announce?: boolean;
}) {
  const t = useT();
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const host = useRef<HTMLDivElement>(null);
  const present = usePresence(open, host, { y: -8, scale: 1, duration: 220 });
  const snapshot = useRef({ message, action, tone });
  useLayoutEffect(() => {
    if (open) snapshot.current = { message, action, tone };
  }, [open, message, action, tone]);
  const content = open ? { message, action, tone } : snapshot.current;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    if (!present) return;
    const element = host.current;
    if (!element) return;
    element.showPopover?.();
    return () => {
      if (element.matches(":popover-open")) element.hidePopover?.();
    };
  }, [present]);
  useEffect(() => {
    if (!open) {
      setHovered(false);
      setFocused(false);
    }
  }, [open]);
  useEffect(() => {
    if (!open || duration <= 0 || hovered || focused) return;
    const timer = setTimeout(() => dismiss.current(), duration);
    return () => clearTimeout(timer);
  }, [open, message, duration, revision, hovered, focused]);

  if (!present) return null;
  return createPortal(
    <div
      ref={host}
      popover="manual"
      className="toast"
      data-tone={content.tone}
      data-visible={open}
      inert={!open}
      role={
        announce ? (content.tone === "error" ? "alert" : "status") : undefined
      }
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      {content.tone === "error" && <AlertIcon className="toast-icon" />}
      {content.tone === "success" && <CheckIcon className="toast-icon" />}
      <span className="toast-message">{content.message}</span>
      {content.action && (
        <Button
          type="button"
          variant="secondary"
          className="toast-action"
          onClick={() => {
            dismiss.current();
            content.action?.onAction();
          }}
        >
          {content.action.label}
        </Button>
      )}
      <IconButton
        type="button"
        className="toast-close"
        aria-label={t.common.close}
        onClick={() => dismiss.current()}
      >
        <CloseIcon className="button-icon" />
      </IconButton>
    </div>,
    document.body,
  );
}
