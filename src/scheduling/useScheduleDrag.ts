import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import type { ScheduleAction } from "./types";

type Channel = { value: number; velocity: number };
/** 形态使用临界阻尼，拖动反向时保留当前状态和速度。 */
function advance(channel: Channel, target: number, dt: number) {
  const delta = channel.value - target,
    impulse = channel.velocity + 28 * delta;
  const decay = Math.exp(-28 * dt);
  channel.value = target + (delta + impulse * dt) * decay;
  channel.velocity = (channel.velocity - 28 * impulse * dt) * decay;
}
function paintShape(
  node: HTMLElement,
  width: number,
  height: number,
  progress: number,
  discardProgress = 0,
) {
  const discard = Math.max(0, Math.min(1, discardProgress));
  node.style.width = String(width) + "px";
  node.style.height = String(height) + "px";
  node.style.setProperty(
    "--schedule-drag-morph",
    String(Math.max(0, Math.min(1, progress)) * (1 - discard)),
  );
  node.style.setProperty("--schedule-discard-progress", String(discard));
}
const translate = (x: number, y: number) =>
  "translate3d(" + x + "px," + y + "px,0)";

export type ScheduleDragSource<Binding> =
  | { kind: "library"; action: ScheduleAction<Binding> }
  | { kind: "entry"; key: string; title: string };
export function useScheduleDrag<Binding>(
  queue: RefObject<HTMLElement | null>,
  library: RefObject<HTMLElement | null>,
  drop: (
    source: ScheduleDragSource<Binding>,
    index: number,
  ) => string | undefined,
  discard: (key: string) => void,
) {
  const [presentation, setPresentation] = useState<{
    source: ScheduleDragSource<Binding>;
    landingKey?: string;
    overIndex?: number | null;
    settling?: boolean;
  } | null>(null);
  const source = presentation?.source ?? null;
  const ghost = useRef<HTMLDivElement>(null),
    placeholder = useRef<HTMLDivElement>(null);
  const commit = useRef(drop);
  const remove = useRef(discard);
  const releaseFrame = useRef(0),
    generation = useRef(0);
  const releaseAnimations = useRef<Animation[]>([]);
  const dropZone = useRef<HTMLElement | null>(null);
  commit.current = drop;
  remove.current = discard;
  const motion = useRef<{
    source: ScheduleDragSource<Binding>;
    id: number;
    capture: HTMLElement;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
    index: number | null;
    discard: boolean;
    frame: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    descriptionHeight: number;
    morph: Channel;
    discardShape: Channel;
    drawnAt: number;
    widthVelocity: number;
    heightVelocity: number;
    renderedWidth: number;
    renderedHeight: number;
    previewIndex: number | null;
    sourceIndex: number;
    sourceOrder: string;
  } | null>(null);
  const released = useRef<NonNullable<typeof motion.current> | null>(null);
  useLayoutEffect(() => {
    const drag = motion.current ?? released.current,
      node = ghost.current;
    if (!drag?.active || !node) return;
    paintShape(node, drag.width, drag.height, drag.morph.value);
    node.style.setProperty(
      "--schedule-drag-description-height",
      String(drag.descriptionHeight) + "px",
    );
    node.style.transform = translate(
      drag.x - drag.offsetX,
      drag.y - drag.offsetY,
    );
    node.style.opacity = "1";
    const order = node.querySelector(".schedule-drag-order");
    if (order) order.textContent = drag.sourceOrder;
  }, [source]);
  const stopRelease = () => {
    ++generation.current;
    cancelAnimationFrame(releaseFrame.current);
    releaseFrame.current = 0;
    for (const animation of releaseAnimations.current) animation.cancel();
    releaseAnimations.current = [];
    released.current = null;
  };
  useEffect(() => {
    const clearDragging = () => {
      if (document.documentElement.dataset.sdDragging === "schedule")
        delete document.documentElement.dataset.sdDragging;
    };
    const clearDropHint = () => {
      dropZone.current?.removeAttribute("data-drop-action");
      dropZone.current = null;
    };
    const draw = (allowScroll: boolean) => {
      const drag = motion.current;
      if (!drag?.active) return;
      // 同一帧集中读命中边界，之后只写影像、插入线和滚动位置。
      const list = queue.current,
        lib = library.current;
      if (!list) return;
      const box = list.getBoundingClientRect(),
        libBox = lib?.getBoundingClientRect();
      const panel = lib?.closest<HTMLElement>(".schedule-library") ?? lib;
      const panelBox = panel?.getBoundingClientRect();
      const region =
        panelBox?.width && panelBox.height
          ? panel
          : list
              .closest(".sd-dialog")
              ?.querySelector<HTMLElement>(
                '.schedule-mobile-tabs [data-tab-id="library"]',
              );
      const regionBox =
        region === panel ? panelBox : region?.getBoundingClientRect();
      const gap = placeholder.current;
      const gapTop = gap?.offsetTop ?? Infinity;
      const gapHeight = gap?.offsetHeight ?? 0;
      // 命中计算使用未经过 FLIP 的布局坐标，并扣除展示占位，避免边界来回抖动。
      const rows = [...list.querySelectorAll<HTMLElement>("[data-entry-key]")]
        .filter(
          (row) =>
            !(
              drag.source.kind === "entry" &&
              row.dataset.entryKey === drag.source.key
            ),
        )
        .map((row) => ({
          top:
            box.top +
            row.offsetTop -
            list.scrollTop -
            (row.offsetTop > gapTop ? gapHeight : 0),
          height: row.offsetHeight,
          width: row.getBoundingClientRect().width,
        }));
      const inside =
        box.width > 0 &&
        box.height > 0 &&
        drag.x >= box.left &&
        drag.x <= box.right &&
        drag.y >= box.top &&
        drag.y <= box.bottom;
      drag.discard = Boolean(
        drag.source.kind === "entry" &&
        regionBox &&
        drag.x >= regionBox.left &&
        drag.x <= regionBox.right &&
        drag.y >= regionBox.top &&
        drag.y <= regionBox.bottom,
      );
      const next = inside
        ? rows.findIndex((row) => drag.y < row.top + row.height / 2)
        : null;
      const index = next === -1 ? rows.length : next;
      drag.index = index;
      const previewIndex = index;
      const changed = drag.previewIndex !== previewIndex;
      if (changed) {
        drag.previewIndex = previewIndex;
        setPresentation((current) =>
          current ? { ...current, overIndex: previewIndex } : current,
        );
      }
      const rowHeight = rows[0]?.height ?? 54;
      const rowWidth =
        box.width > 0
          ? (rows[0]?.width ??
            box.width - (list.offsetWidth - list.clientWidth))
          : drag.width;
      const scrollTarget = (element: HTMLElement, rect: DOMRect) => {
        if (
          !allowScroll ||
          drag.x < rect.left ||
          drag.x > rect.right ||
          drag.y < rect.top ||
          drag.y > rect.bottom
        )
          return null;
        const delta =
          drag.y < rect.top + 32
            ? -Math.min(10, (rect.top + 32 - drag.y) * 0.3)
            : drag.y > rect.bottom - 32
              ? Math.min(10, (drag.y - rect.bottom + 32) * 0.3)
              : 0;
        const top = Math.max(
          0,
          Math.min(
            element.scrollHeight - element.clientHeight,
            element.scrollTop + delta,
          ),
        );
        return top === element.scrollTop ? null : { element, top };
      };
      const scrolling =
        scrollTarget(list, box) ??
        (drag.source.kind === "library" && lib && libBox
          ? scrollTarget(lib, libBox)
          : null);
      const placeholderHeight = rowHeight + "px";
      if (
        list.style.getPropertyValue("--schedule-placeholder-height") !==
        placeholderHeight
      )
        list.style.setProperty(
          "--schedule-placeholder-height",
          placeholderHeight,
        );
      const now = performance.now(),
        dt = Math.max(0.001, Math.min(0.05, (now - drag.drawnAt) / 1000));
      drag.drawnAt = now;
      const journey = Math.max(1, drag.startX - (box.left + box.width / 2));
      const targetMorph =
        drag.source.kind === "entry" || inside
          ? 1
          : box.width > 0
            ? Math.max(0, Math.min(1, (drag.startX - drag.x) / journey))
            : 0;
      advance(drag.morph, targetMorph, dt);
      const discardTarget = drag.discard ? 1 : 0;
      advance(drag.discardShape, discardTarget, dt);
      drag.morph.value = Math.max(0, Math.min(1, drag.morph.value));
      const progress = drag.morph.value;
      const normalWidth = drag.width + (rowWidth - drag.width) * progress;
      const edgeInset = 8;
      const discardCardWidth = Math.min(
        normalWidth,
        280,
        (panelBox?.width || 296) - 2 * edgeInset,
        window.innerWidth - 2 * edgeInset,
      );
      const discardProgress = Math.max(0, Math.min(1, drag.discardShape.value));
      const width =
        normalWidth + (discardCardWidth - normalWidth) * discardProgress;
      const normalHeight = drag.height + (rowHeight - drag.height) * progress;
      const height = normalHeight + (84 - normalHeight) * discardProgress;
      const freeX = drag.x - (width * drag.offsetX) / drag.width;
      const freeY = drag.y - (height * drag.offsetY) / drag.height;
      // 移除卡片靠近窗口右缘时向内收齐，指针留在标题一行。
      const cardX = Math.max(
        edgeInset,
        Math.min(freeX, window.innerWidth - width - edgeInset),
      );
      const cardY = drag.y - 27;
      const x = freeX + (cardX - freeX) * discardProgress;
      const y = freeY + (cardY - freeY) * discardProgress;
      drag.widthVelocity = (width - drag.renderedWidth) / dt;
      drag.heightVelocity = (height - drag.renderedHeight) / dt;
      drag.renderedWidth = width;
      drag.renderedHeight = height;
      if (ghost.current) {
        paintShape(ghost.current, width, height, progress, discardProgress);
        ghost.current.style.transform = translate(x, y);
        const dropAction = drag.discard ? "discard" : "";
        if (ghost.current.dataset.dropAction !== dropAction)
          ghost.current.dataset.dropAction = dropAction;
        const order = ghost.current.querySelector(".schedule-drag-order");
        if (order && index !== null && order.textContent !== String(index + 1))
          order.textContent = String(index + 1);
      }
      if (dropZone.current !== region)
        dropZone.current?.removeAttribute("data-drop-action");
      dropZone.current = region ?? null;
      if (region) {
        if (drag.discard && region.dataset.dropAction !== "discard")
          region.dataset.dropAction = "discard";
        else if (!drag.discard && region.hasAttribute("data-drop-action"))
          region.removeAttribute("data-drop-action");
      }
      if (scrolling) scrolling.element.scrollTop = scrolling.top;
      const unsettled =
        Math.abs(drag.morph.value - targetMorph) > 0.0005 ||
        Math.abs(drag.morph.velocity) > 0.01 ||
        Math.abs(drag.discardShape.value - discardTarget) > 0.001 ||
        Math.abs(drag.discardShape.velocity) > 0.02;
      drag.frame =
        scrolling || changed || unsettled
          ? requestAnimationFrame(() => draw(true))
          : 0;
    };
    const move = (event: PointerEvent) => {
      const drag = motion.current;
      if (!drag || drag.id !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (
        !drag.active &&
        Math.hypot(drag.x - drag.startX, drag.y - drag.startY) > 4
      ) {
        document.documentElement.dataset.sdDragging = "schedule";
        // 指针按下由拖动接管，浏览器不会自动清掉原来在左侧的焦点。
        const focused = document.activeElement;
        if (
          focused instanceof HTMLElement &&
          queue.current?.closest(".schedule-settings")?.contains(focused)
        )
          focused.blur();
        drag.active = true;
        flushSync(() =>
          setPresentation({
            source: drag.source,
            overIndex: drag.source.kind === "entry" ? drag.sourceIndex : null,
          }),
        );
      }
      if (drag.active) {
        event.preventDefault();
        if (!drag.frame) drag.frame = requestAnimationFrame(() => draw(true));
      }
    };
    const finish = (apply: boolean) => {
      const drag = motion.current;
      if (!drag) return;
      cancelAnimationFrame(drag.frame);
      if (drag.active) {
        draw(false);
        cancelAnimationFrame(drag.frame);
      }
      motion.current = null;
      if (drag.capture.hasPointerCapture(drag.id))
        drag.capture.releasePointerCapture(drag.id);
      clearDropHint();
      if (!drag.active) {
        clearDragging();
        return;
      }
      const discarded = apply && drag.discard && drag.source.kind === "entry";
      let destination: string | undefined;
      released.current = drag;
      // 只在松手提交语义状态；目标行与拖影在同次提交交接，不能露出一帧半透明行。
      flushSync(() => {
        if (discarded && drag.source.kind === "entry")
          remove.current(drag.source.key);
        else if (apply && drag.index !== null)
          destination = commit.current(drag.source, drag.index);
        const landingKey = discarded
          ? undefined
          : (destination ??
            (drag.source.kind === "entry" ? drag.source.key : undefined));
        setPresentation({
          source: drag.source,
          settling: true,
          ...(landingKey ? { landingKey } : {}),
        });
      });
      clearDragging();
      const current = ++generation.current;
      const complete = () => {
        if (generation.current !== current || !ghost.current?.isConnected)
          return;
        flushSync(() => setPresentation(null));
        stopRelease();
      };
      releaseFrame.current = requestAnimationFrame(() => {
        releaseFrame.current = 0;
        const node = ghost.current;
        if (!node || generation.current !== current) return;
        if (discarded) {
          const transform = getComputedStyle(node).transform;
          const animation = node.animate(
            [
              { opacity: 1, transform },
              { opacity: 0, transform: `${transform} scale(0.94)` },
            ],
            {
              duration: 140,
              easing: "cubic-bezier(0.2,0,0,1)",
              fill: "forwards",
            },
          );
          releaseAnimations.current.push(animation);
          void animation.finished.then(complete, () => {});
          return;
        }
        node.removeAttribute("data-drop-action");
        const candidate = destination
          ? queue.current?.querySelector<HTMLElement>(
              `[data-entry-key="${destination}"]`,
            )
          : drag.capture.closest<HTMLElement>(
              ".schedule-library-row,.schedule-queue-row",
            );
        const target =
          candidate?.isConnected && candidate.getClientRects().length
            ? candidate
            : null;
        const rect = target?.getBoundingClientRect();
        const start = node.getBoundingClientRect();
        const to = rect
          ? { x: rect.left, y: rect.top }
          : { x: start.left, y: start.top };
        const rowTarget = Boolean(destination || drag.source.kind === "entry");
        const goal = rowTarget ? 1 : 0;
        const width = { value: start.width, velocity: drag.widthVelocity };
        const height = { value: start.height, velocity: drag.heightVelocity };
        const morph = { ...drag.morph };
        const discardShape = { ...drag.discardShape };
        const targetWidth = rect?.width ?? start.width,
          targetHeight = rect?.height ?? start.height;
        const order = node.querySelector(".schedule-drag-order");
        const targetOrder = target?.querySelector(".schedule-order");
        if (order && targetOrder) order.textContent = targetOrder.textContent;
        let previous = performance.now();
        const shape = new Promise<void>((resolve) => {
          const tick = (now: number) => {
            if (generation.current !== current) return;
            const dt = Math.max(0.001, Math.min(0.05, (now - previous) / 1000));
            previous = now;
            advance(width, targetWidth, dt);
            advance(height, targetHeight, dt);
            advance(morph, goal, dt);
            advance(discardShape, 0, dt);
            paintShape(
              node,
              width.value,
              height.value,
              morph.value,
              discardShape.value,
            );
            if (
              Math.abs(width.value - targetWidth) +
                Math.abs(height.value - targetHeight) <
                0.05 &&
              Math.abs(morph.value - goal) < 0.0005 &&
              Math.abs(discardShape.value) < 0.001 &&
              Math.abs(width.velocity) + Math.abs(height.velocity) < 1
            ) {
              paintShape(node, targetWidth, targetHeight, goal);
              releaseFrame.current = requestAnimationFrame(() => resolve());
              return;
            }
            releaseFrame.current = requestAnimationFrame(tick);
          };
          releaseFrame.current = requestAnimationFrame(tick);
        });
        const movement = node.animate(
          [
            { transform: getComputedStyle(node).transform },
            { transform: translate(to.x, to.y) },
          ],
          {
            duration: 240,
            easing: "cubic-bezier(0.2,0,0,1)",
            fill: "forwards",
          },
        );
        releaseAnimations.current.push(movement);
        // 位移只在松手后落位，形态完成后再由真实列表行接手。
        void Promise.all([shape, movement.finished]).then(complete, () => {});
      });
    };
    const up = (event: PointerEvent) => {
      const drag = motion.current;
      if (drag?.id !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      finish(true);
    };
    const cancel = (event: PointerEvent) => {
      if (motion.current?.id === event.pointerId) finish(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && motion.current) {
        event.preventDefault();
        event.stopImmediatePropagation();
        finish(false);
      }
    };
    const cancelGesture = () => finish(false);
    const scroll = () => {
      const drag = motion.current;
      if (drag?.active && !drag.frame)
        drag.frame = requestAnimationFrame(() => draw(false));
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancelGesture);
    window.addEventListener("resize", cancelGesture);
    document.addEventListener("scroll", scroll, true);
    window.addEventListener("keydown", key, true);
    return () => {
      const drag = motion.current;
      motion.current = null;
      if (drag) {
        cancelAnimationFrame(drag.frame);
        if (drag.capture.hasPointerCapture(drag.id))
          drag.capture.releasePointerCapture(drag.id);
      }
      clearDropHint();
      clearDragging();
      stopRelease();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancelGesture);
      window.removeEventListener("resize", cancelGesture);
      document.removeEventListener("scroll", scroll, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [queue, library]);
  const start = (
    event: ReactPointerEvent<HTMLElement>,
    next: ScheduleDragSource<Binding>,
  ) => {
    if (event.button !== 0 || motion.current) return;
    stopRelease();
    if (ghost.current) flushSync(() => setPresentation(null));
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = (
      event.currentTarget.closest(
        ".schedule-library-row,.schedule-queue-row",
      ) ?? event.currentTarget
    ).getBoundingClientRect();
    const sourceRow = event.currentTarget.closest<HTMLElement>(
      ".schedule-queue-row",
    );
    const sourceIndex = sourceRow
      ? [
          ...(queue.current?.querySelectorAll<HTMLElement>(
            "[data-entry-key]",
          ) ?? []),
        ].indexOf(sourceRow)
      : -1;
    motion.current = {
      source: next,
      id: event.pointerId,
      capture: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      active: false,
      index: null,
      discard: false,
      frame: 0,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      descriptionHeight:
        event.currentTarget
          .closest(".schedule-library-row")
          ?.querySelector("p")
          ?.getBoundingClientRect().height ?? 0,
      morph: { value: next.kind === "entry" ? 1 : 0, velocity: 0 },
      discardShape: { value: 0, velocity: 0 },
      drawnAt: performance.now(),
      widthVelocity: 0,
      heightVelocity: 0,
      renderedWidth: rect.width,
      renderedHeight: rect.height,
      previewIndex: next.kind === "entry" ? sourceIndex : null,
      sourceIndex,
      sourceOrder:
        sourceRow?.querySelector(".schedule-order")?.textContent ?? "1",
    };
  };
  return {
    source,
    dragging: Boolean(source) && !presentation?.settling,
    landingKey: presentation?.landingKey,
    overIndex: presentation?.overIndex ?? null,
    ghost,
    placeholder,
    start,
  };
}
