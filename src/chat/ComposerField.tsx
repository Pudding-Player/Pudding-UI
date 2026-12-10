import {
  forwardRef,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { TextField } from "../controls/TextField";
import "./ComposerField.css";

export const ComposerField = forwardRef<
  HTMLTextAreaElement,
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & {
    highlightTerms?: readonly string[];
  }
>(function ComposerField(props, ref) {
  const { highlightTerms, ...fieldProps } = props;
  const inner = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const placeCaret = useRef<() => void>(() => {});
  const [uncontrolled, setUncontrolled] = useState(
    String(props.defaultValue ?? ""),
  );
  const value = String(props.value ?? uncontrolled);
  const highlighted = useMemo(() => {
    const terms = [...new Set(highlightTerms ?? [])]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    if (!terms.length) return { found: false, parts: [] as ReactNode[] };
    const escaped = terms.map((term) =>
      term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    );
    const pattern = new RegExp(`(^|\\s)(${escaped.join("|")})(?=$|\\s)`, "gu");
    const parts: ReactNode[] = [];
    let offset = 0,
      found = false;
    for (const match of value.matchAll(pattern)) {
      const start = match.index + match[1]!.length;
      parts.push(value.slice(offset, start));
      parts.push(<mark key={start}>{match[2]}</mark>);
      offset = start + match[2]!.length;
      found = true;
    }
    parts.push(value.slice(offset), "\u200b");
    return { found, parts };
  }, [value, highlightTerms]);

  useLayoutEffect(() => {
    const node = inner.current;
    if (!node) return;
    if (CSS.supports("field-sizing", "content")) return;
    const resize = () => {
      node.style.height = "auto";
      node.style.height = `${Math.min(node.scrollHeight, 180)}px`;
    };
    resize();
    // 换行也受窗口/侧栏宽度影响；仅观察宽度，避免高度调整触发循环。
    let width = node.clientWidth;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth === width) return;
      width = node.clientWidth;
      resize();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  useLayoutEffect(() => {
    const area = inner.current,
      layer = mirror.current;
    if (!area || !layer) return;
    const sync = () => {
      const style = getComputedStyle(area);
      layer.style.font = style.font;
      layer.style.letterSpacing = style.letterSpacing;
      layer.style.wordSpacing = style.wordSpacing;
      layer.style.tabSize = style.tabSize;
      layer.style.textAlign = style.textAlign;
      layer.style.padding = style.padding;
      layer.style.width = `${area.getBoundingClientRect().width - (area.offsetWidth - area.clientWidth)}px`;
      layer.style.height = `${area.clientHeight}px`;
      layer.scrollTop = area.scrollTop;
      layer.scrollLeft = area.scrollLeft;
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(area);
    return () => observer.disconnect();
  }, [value, highlightTerms !== undefined]);

  // 自绘光标：系统光标只有 1 像素，并且生硬地亮灭。这里用一份不可见的副本量出插入点，
  // 画一根 2 像素的圆角竖线；输入时保持常亮，停手后才柔和闪烁。
  useLayoutEffect(() => {
    const area = inner.current,
      layer = ruler.current,
      node = caret.current;
    if (!area || !layer || !node) return;
    // 前后文字都放回副本，换行才与输入框一致；标记夹在中间，位置就是插入点。
    const text = document.createTextNode("");
    const mark = document.createElement("span");
    const after = document.createTextNode("");
    // 标记自己没有行框（空内容、空行行首）时量不出高度，另放一个带字的探针。
    const probe = document.createElement("span");
    const glyph = document.createElement("span");
    probe.className = "sd-composer-caret-probe";
    glyph.textContent = "0";
    probe.append(glyph);
    layer.append(probe, text, mark, after);
    let idle = 0;
    let previous = "";
    const place = () => {
      const style = getComputedStyle(area);
      layer.style.font = style.font;
      layer.style.letterSpacing = style.letterSpacing;
      layer.style.wordSpacing = style.wordSpacing;
      layer.style.tabSize = style.tabSize;
      layer.style.textAlign = style.textAlign;
      // 出现滚动条时可用宽度会变，每次都按当前宽度量，换行才与输入框一致。
      layer.style.width = `${area.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)}px`;
      const start = area.selectionStart ?? 0;
      // 失焦、有选区或窗口不在前台时不画；系统光标在这些状态下同样不显示。
      if (
        document.activeElement !== area ||
        !document.hasFocus() ||
        start !== (area.selectionEnd ?? start)
      ) {
        node.hidden = true;
        return;
      }
      text.nodeValue = area.value.slice(0, start);
      after.nodeValue = area.value.slice(start);
      const height = glyph.offsetHeight;
      const box = mark.getBoundingClientRect();
      const origin = layer.getBoundingClientRect();
      // 取整到整像素，1 倍像素密度下两侧边缘才不发虚。
      const left = Math.round(
        area.offsetLeft +
          area.clientLeft +
          parseFloat(style.paddingLeft) +
          box.left -
          origin.left -
          area.scrollLeft,
      );
      // 标记落在空行行首时贴的是行框顶，按行高把竖线放回行的中间，与有文字的行齐平。
      const top = Math.round(
        area.offsetTop +
          area.clientTop +
          parseFloat(style.paddingTop) +
          box.top -
          origin.top -
          area.scrollTop +
          (box.height
            ? 0
            : Math.floor((parseFloat(style.lineHeight) - height) / 2)),
      );
      node.hidden = false;
      node.style.height = `${height}px`;
      node.style.transform = `translate(${left}px, ${top}px)`;
      // 内容或插入点变了就先常亮，像终端那样停手再开始闪烁。
      const state = `${area.value}\n${start}`;
      if (state === previous) return;
      previous = state;
      node.dataset.busy = "";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        delete node.dataset.busy;
      }, 480);
    };
    placeCaret.current = place;
    const sync = () => place();
    const onSelection = () => {
      if (document.activeElement === area) place();
    };
    const onFocus = () => {
      previous = "";
      place();
    };
    const listened = ["input", "scroll", "keyup", "mouseup", "touchend"];
    const observer = new ResizeObserver(place);
    observer.observe(area);
    document.addEventListener("selectionchange", onSelection);
    window.addEventListener("blur", sync);
    window.addEventListener("focus", sync);
    for (const type of listened) area.addEventListener(type, sync);
    area.addEventListener("focus", onFocus);
    area.addEventListener("blur", sync);
    document.fonts.addEventListener("loadingdone", sync);
    place();
    return () => {
      observer.disconnect();
      window.clearTimeout(idle);
      document.removeEventListener("selectionchange", onSelection);
      window.removeEventListener("blur", sync);
      window.removeEventListener("focus", sync);
      for (const type of listened) area.removeEventListener(type, sync);
      area.removeEventListener("focus", onFocus);
      area.removeEventListener("blur", sync);
      document.fonts.removeEventListener("loadingdone", sync);
      layer.textContent = "";
      placeCaret.current = () => {};
    };
  }, []);

  // 外部改写内容（发送后清空、插入技能名）不会触发输入事件，按内容再对一次位置。
  useLayoutEffect(() => {
    placeCaret.current();
  }, [value]);

  const field = (
    <TextField
      {...fieldProps}
      onChange={(event) => {
        if (props.value === undefined && highlightTerms !== undefined)
          setUncontrolled(event.currentTarget.value);
        props.onChange?.(event);
      }}
      onScroll={(event) => {
        if (mirror.current) {
          mirror.current.scrollTop = event.currentTarget.scrollTop;
          mirror.current.scrollLeft = event.currentTarget.scrollLeft;
        }
        props.onScroll?.(event);
      }}
      className={["sd-composer-field", props.className]
        .filter(Boolean)
        .join(" ")}
      multiline
      bare
      rows={1}
      ref={(node) => {
        const area = node as HTMLTextAreaElement | null;
        inner.current = area;
        if (typeof ref === "function") ref(area);
        else if (ref) ref.current = area;
      }}
    />
  );
  return (
    <div className="sd-composer-editor" data-highlighted={highlighted.found}>
      <div
        ref={mirror}
        className="sd-composer-highlights"
        aria-hidden="true"
        hidden={!highlighted.found}
      >
        {highlighted.parts}
      </div>
      {field}
      <span
        ref={caret}
        className="sd-composer-caret"
        aria-hidden="true"
        hidden
      />
      <div ref={ruler} className="sd-composer-ruler" aria-hidden="true" />
    </div>
  );
});
