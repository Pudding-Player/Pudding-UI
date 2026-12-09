import { driver, type Driver, type Side, type Alignment } from "driver.js";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { Button, IconButton } from "../Button";
import { CloseIcon } from "../icons";
import { animateVisual, cancelVisual } from "../motion";
import "./Guide.css";

export type GuideStep = {
  id: string;
  element?: string | Element | (() => Element);
  title: string;
  description: ReactNode;
  side?: Side;
  align?: Alignment;
  interactive?: boolean;
};

export type GuideProps = {
  open: boolean;
  steps: readonly GuideStep[];
  initialStep?: number;
  onClose(reason: "complete" | "dismiss"): void;
  onStepChange?(step: GuideStep, index: number): void;
  onNext?(step: GuideStep, index: number): boolean | Promise<boolean>;
  nextDisabled?: boolean;
  dismissible?: boolean;
  labels?: Partial<{
    previous: string;
    next: string;
    done: string;
    dismiss: string;
  }>;
};

type GuideView = {
  mount: HTMLElement;
  wrapper: HTMLElement;
  step: GuideStep;
  index: number;
  total: number;
};
type GuideRuntime = {
  engine: Driver;
  move(direction: "next" | "previous"): void;
  finish(reason: "complete" | "dismiss"): void;
  resume(): void;
  dispose(): void;
};

const windowControlsSelector = "[data-guide-window-controls]";

function clearContainerPopoverState(element: Element | undefined) {
  if (
    !element?.matches(":is(div, section, label):not([role])") ||
    element.getAttribute("aria-controls") !== "driver-popover-content"
  )
    return;
  // 高亮容器只负责定位，实际弹出的说明由气泡自己的 ARIA 关系表达。
  element.removeAttribute("aria-controls");
  element.removeAttribute("aria-expanded");
  element.removeAttribute("aria-haspopup");
}

function createGuideFrost(overlay: SVGSVGElement, id: string) {
  const shape = overlay.querySelector<SVGPathElement>(":scope > path");
  if (!shape) return null;

  // 复用 Driver 更新的镂空路径，让磨砂跟随高亮移动和调整尺寸。
  const svg = "http://www.w3.org/2000/svg";
  const clip = document.createElementNS(svg, "clipPath");
  const use = document.createElementNS(svg, "use");
  shape.id = `${id}-shape`;
  shape.style.fill = `var(--guide-mask, ${shape.style.fill})`;
  shape.style.opacity = `var(--guide-mask-opacity, ${shape.style.opacity})`;
  clip.id = `${id}-clip`;
  use.setAttribute("href", `#${shape.id}`);
  use.setAttribute("clip-rule", "evenodd");
  clip.append(use);
  const defs = document.createElementNS(svg, "defs");
  defs.append(clip);
  overlay.append(defs);
  overlay.classList.add("sd-guide-overlay");

  const frost = document.createElement("div");
  frost.className = "sd-guide-frost";
  frost.setAttribute("aria-hidden", "true");
  frost.style.clipPath = `url("#${clip.id}")`;
  frost.style.zIndex = overlay.style.zIndex;
  overlay.before(frost);
  return frost;
}

/** Driver.js 负责高亮、滚动与避让，React 负责共用控件和内容。每次打开捕获本轮步骤。 */
export function Guide({
  open,
  steps,
  initialStep = 0,
  onClose,
  onStepChange,
  onNext,
  nextDisabled = false,
  dismissible = true,
  labels,
}: GuideProps) {
  const latest = useRef({
    steps,
    initialStep,
    onClose,
    onStepChange,
    onNext,
    nextDisabled,
    dismissible,
  });
  latest.current = {
    steps,
    initialStep,
    onClose,
    onStepChange,
    onNext,
    nextDisabled,
    dismissible,
  };
  const runtime = useRef<GuideRuntime | null>(null);
  const [view, setView] = useState<GuideView | null>(null);
  const [advancing, setAdvancing] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const content = useRef<HTMLDivElement>(null);
  const text = {
    previous: "上一步",
    next: "下一步",
    done: "完成",
    dismiss: "跳过引导",
    ...labels,
  };

  useEffect(() => {
    if (!open) {
      runtime.current?.finish("dismiss");
      return;
    }
    if (runtime.current) {
      runtime.current.resume();
      return;
    }
    const snapshot = [...latest.current.steps];
    if (!snapshot.length) return;
    const previousFocus = document.activeElement;
    let disposed = false;
    let closing = false;
    let moving = true;
    let generation = 0;
    let reason: "complete" | "dismiss" = "dismiss";
    let wrapper: HTMLElement | null = null;
    let pendingEntrance: HTMLElement | null = null;
    let overlay: SVGSVGElement | null = null;
    let frost: HTMLDivElement | null = null;
    let overlayMotion: Animation[] = [];

    const syncOverlay = () => {
      const next = document.querySelector<SVGSVGElement>(
        ".driver-active .driver-overlay",
      );
      if (!next) return;
      overlayObserver.disconnect();
      if (next !== overlay) {
        frost?.remove();
        overlay = next;
        frost = createGuideFrost(overlay, `sd-guide-${titleId}`);
      } else if (frost && frost.parentNode !== overlay.parentNode) {
        overlay.before(frost);
      }
    };
    const overlayObserver = new MutationObserver(syncOverlay);
    const cancelOverlayMotion = () => {
      for (const animation of overlayMotion) animation.cancel();
      overlayMotion = [];
    };
    const reveal = (panel: HTMLElement) => {
      moving = true;
      void animateVisual(panel, { opacity: 1 }, 240).then(
        () => {
          if (disposed || closing || wrapper !== panel) return;
          moving = false;
          panel.inert = false;
          const next = panel.querySelector<HTMLButtonElement>(
            "[data-guide-next]:enabled",
          );
          if (next) {
            next.dataset.guideAutoFocus = "";
            next.focus({ preventScroll: true });
          }
        },
        () => {},
      );
    };

    const onKey = (event: KeyboardEvent) => {
      if (!["Escape", "ArrowLeft", "ArrowRight", "Tab"].includes(event.key))
        return;
      const active = document.activeElement;
      const target = engine.getActiveElement();
      const interactive =
        engine.getActiveStep()?.disableActiveInteraction === false;
      const menu = document.querySelector('[role="listbox"]');
      if (
        interactive &&
        !closing &&
        (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
        active instanceof Element &&
        (target?.contains(active) || menu?.contains(active))
      )
        return;
      if (interactive && !closing && event.key === "Escape" && menu) return;
      if (event.key !== "Tab") event.stopImmediatePropagation();
      if (closing) {
        event.preventDefault();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        if (latest.current.dismissible) finish("dismiss");
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move("next");
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move("previous");
      }
      if (event.key === "Tab") {
        const selector =
          'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
        const windowControls = document.querySelector(windowControlsSelector);
        const roots = interactive
          ? [target, menu, wrapper, windowControls]
          : [wrapper, windowControls];
        const items = roots
          .flatMap((root) =>
            root ? [...root.querySelectorAll<HTMLElement>(selector)] : [],
          )
          .filter(
            (node) => node.getClientRects().length > 0 && node.tabIndex >= 0,
          );
        event.preventDefault();
        const current = items.findIndex(
          (node) => node === document.activeElement,
        );
        const next =
          current < 0
            ? event.shiftKey
              ? items.length - 1
              : 0
            : (current + (event.shiftKey ? -1 : 1) + items.length) %
              items.length;
        const item = items[next];
        if (item) {
          delete item.dataset.guideAutoFocus;
          item.focus();
        }
      }
    };

    const finish = (nextReason: "complete" | "dismiss") => {
      if (nextReason === "dismiss" && !latest.current.dismissible) return;
      if (closing || disposed) return;
      closing = true;
      reason = nextReason;
      const token = ++generation;
      if (wrapper) wrapper.inert = true;
      const layers = [frost, overlay].filter((layer) => layer !== null);
      overlayMotion = layers.map((layer) =>
        layer.animate(
          [{ opacity: getComputedStyle(layer).opacity }, { opacity: 0 }],
          { duration: 200, fill: "forwards" },
        ),
      );
      const motion = wrapper
        ? animateVisual(wrapper, { opacity: 0 }, 200)
        : Promise.resolve();
      void Promise.all([
        motion,
        ...overlayMotion.map((animation) => animation.finished),
      ]).then(
        () => {
          if (!disposed && closing && token === generation) engine.destroy();
        },
        () => {},
      );
    };

    const move = (direction: "next" | "previous") => {
      if (closing || moving || disposed) return;
      if (direction === "previous" && engine.isFirstStep()) return;
      if (direction === "next" && latest.current.nextDisabled) return;
      moving = true;
      setAdvancing(true);
      const token = ++generation;
      const index = engine.getActiveIndex() ?? 0;
      const step =
        latest.current.steps.find(
          (candidate) => candidate.id === snapshot[index]?.id,
        ) ?? snapshot[index]!;
      void Promise.resolve()
        .then(() =>
          direction === "next"
            ? (latest.current.onNext?.(step, index) ?? true)
            : true,
        )
        .then(async (allowed) => {
          if (disposed || closing || token !== generation) return;
          if (!allowed) {
            moving = false;
            setAdvancing(false);
            return;
          }
          if (direction === "next" && engine.isLastStep()) {
            moving = false;
            finish("complete");
            return;
          }
          if (wrapper) wrapper.inert = true;
          if (wrapper) await animateVisual(wrapper, { opacity: 0 }, 120);
          if (disposed || closing || token !== generation) return;
          if (direction === "next") engine.moveNext();
          else engine.movePrevious();
        })
        .catch(() => {
          if (!disposed && !closing && token === generation) {
            moving = false;
            setAdvancing(false);
          }
        });
    };

    const engine = driver({
      animate: true,
      duration: 320,
      overlayColor: "#131517",
      overlayOpacity: 0.48,
      stagePadding: 6,
      stageRadius: 12,
      popoverOffset: 14,
      popoverClass: "sd-guide",
      showButtons: [],
      disableActiveInteraction: true,
      allowedElements: windowControlsSelector,
      overlayClickBehavior: "none",
      smoothScroll: true,
      focus: "none",
      allowKeyboardControl: false,
      allowClose: dismissible,
      steps: snapshot.map((step) => ({
        ...(step.element ? { element: step.element } : {}),
        disableActiveInteraction: !step.interactive,
        ...(step.interactive
          ? { allowedElements: [windowControlsSelector, '[role="listbox"]'] }
          : {}),
        popover: {
          description: " ",
          side: step.side ?? "bottom",
          align: step.align ?? "start",
        },
      })),
      onPopoverRender(popover, options) {
        const index = options.index ?? 0;
        const step = snapshot[index];
        if (!step || disposed) return;
        clearContainerPopoverState(engine.getActiveElement());
        syncOverlay();
        wrapper = popover.wrapper;
        pendingEntrance = wrapper;
        wrapper.inert = true;
        wrapper.style.opacity = "0";
        wrapper.setAttribute("aria-labelledby", titleId);
        wrapper.setAttribute("aria-describedby", descriptionId);
        wrapper.setAttribute(
          "aria-modal",
          String(
            !step.interactive &&
              !document.querySelector(windowControlsSelector),
          ),
        );
        wrapper.setAttribute("role", "dialog");
        popover.description.replaceChildren();
        // Driver 紧接这个钩子测量气泡。先提交完整内容，避免按空壳定位后跳动。
        flushSync(() => {
          setAdvancing(false);
          setView({
            mount: popover.description,
            wrapper: popover.wrapper,
            step,
            index,
            total: snapshot.length,
          });
          latest.current.onStepChange?.(step, index);
        });
      },
      onPopoverPositioned({ wrapper: positioned }) {
        if (disposed) return;
        const reservedTop =
          Number.parseFloat(
            getComputedStyle(positioned).getPropertyValue("--title-bar-height"),
          ) || 0;
        if (
          reservedTop &&
          positioned.getBoundingClientRect().top < reservedTop
        ) {
          positioned.style.top = `${reservedTop}px`;
          positioned.style.bottom = "auto";
        }
      },
      onHighlighted(element) {
        clearContainerPopoverState(element);
        const presented = pendingEntrance;
        // 此时高亮已落位。等 Driver 结束本次测量后，用滚动后的坐标显示气泡。
        queueMicrotask(() => {
          if (
            !presented ||
            closing ||
            disposed ||
            pendingEntrance !== presented
          )
            return;
          engine.refresh();
          pendingEntrance = null;
          reveal(presented);
        });
      },
      onDestroyStarted(_element, _step, options) {
        finish(options.reason === "done" ? "complete" : "dismiss");
      },
      onDestroyed() {
        document.removeEventListener("keydown", onKey, true);
        overlayObserver.disconnect();
        cancelOverlayMotion();
        frost?.remove();
        cancelVisual(wrapper);
        if (runtime.current?.engine === engine) runtime.current = null;
        if (!disposed) {
          setView(null);
          setAdvancing(false);
          latest.current.onClose(reason);
        }
        if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
          previousFocus.focus({ preventScroll: true });
      },
    });
    runtime.current = {
      engine,
      move,
      finish,
      resume() {
        if (!closing) return;
        generation++;
        closing = false;
        cancelOverlayMotion();
        if (wrapper) reveal(wrapper);
      },
      dispose() {
        disposed = true;
        generation++;
        if (runtime.current?.engine === engine) runtime.current = null;
        overlayObserver.disconnect();
        cancelOverlayMotion();
        frost?.remove();
        cancelVisual(wrapper);
        document.removeEventListener("keydown", onKey, true);
        engine.destroy();
      },
    };
    document.addEventListener("keydown", onKey, true);
    overlayObserver.observe(document.body, { childList: true, subtree: true });
    // 首次定位的同步提交必须发生在 React 效果执行完之后。
    queueMicrotask(() => {
      if (disposed || closing) return;
      engine.drive(
        Math.max(0, Math.min(snapshot.length - 1, latest.current.initialStep)),
      );
    });
  }, [open, titleId, descriptionId]);

  useEffect(() => () => runtime.current?.dispose(), []);

  useLayoutEffect(() => {
    if (!view || !content.current) return;
    const node = content.current;
    let width = node.offsetWidth;
    let height = node.offsetHeight;
    const observer = new ResizeObserver(() => {
      const nextWidth = node.offsetWidth;
      const nextHeight = node.offsetHeight;
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      runtime.current?.engine.refresh();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelVisual(view.wrapper);
    };
  }, [view]);

  if (!view) return null;
  const currentStep =
    steps.find((step) => step.id === view.step.id) ?? view.step;
  return createPortal(
    <div ref={content} className="sd-guide-content" key={view.step.id}>
      <div className="sd-guide-heading">
        <h2 id={titleId}>{currentStep.title}</h2>
        {dismissible && (
          <IconButton
            type="button"
            aria-label={text.dismiss}
            title={text.dismiss}
            onClick={() => runtime.current?.finish("dismiss")}
          >
            <CloseIcon />
          </IconButton>
        )}
      </div>
      <div id={descriptionId} className="sd-guide-description">
        {currentStep.description}
      </div>
      <div className="sd-guide-footer">
        <span
          className="sd-guide-progress"
          aria-live="polite"
          aria-atomic="true"
        >
          {view.index + 1} / {view.total}
        </span>
        <div className="sd-guide-actions">
          {view.index > 0 && (
            <Button
              type="button"
              variant="subtle"
              disabled={advancing}
              onClick={() => runtime.current?.move("previous")}
            >
              {text.previous}
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            disabled={nextDisabled || advancing}
            data-guide-next
            onBlur={(event) => {
              delete event.currentTarget.dataset.guideAutoFocus;
            }}
            onClick={() => {
              runtime.current?.move("next");
            }}
          >
            {view.index === view.total - 1 ? text.done : text.next}
          </Button>
        </div>
      </div>
    </div>,
    view.mount,
  );
}
