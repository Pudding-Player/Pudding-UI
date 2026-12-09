import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Button, IconButton, type ButtonProps } from "../Button";
import { AlertIcon } from "../icons";
import { useT } from "../i18n";
import { Toast, type ToastAction, type ToastTone } from "./Toast";

type Notice = {
  id: number;
  owner: symbol;
  text: string;
  tone: ToastTone;
  action: ToastAction | undefined;
};
type Options = { action?: ToastAction };

function createMessageStore() {
  let notices: Notice[] = [];
  let nextId = 0;
  const listeners = new Set<() => void>();
  const publish = (next: Notice[]) => {
    notices = next;
    listeners.forEach((listener) => listener());
  };
  return {
    current: () => notices[0] ?? null,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    show(owner: symbol, text: string, tone: ToastTone, action?: ToastAction) {
      text = text.trim();
      if (!text) return;
      const index = notices.findIndex(
        (item) =>
          item.owner === owner && item.text === text && item.tone === tone,
      );
      if (index >= 0 && notices[index]?.action === action) return;
      const item = { id: ++nextId, owner, text, tone, action };
      const next = [...notices];
      if (index < 0) next.push(item);
      else next[index] = item;
      publish(next);
    },
    dismissOwner(owner: symbol) {
      if (notices.some((item) => item.owner === owner))
        publish(notices.filter((item) => item.owner !== owner));
    },
    dismiss(id: number) {
      if (notices[0]?.id === id) publish(notices.slice(1));
    },
  };
}

const MessageContext = createContext<ReturnType<
  typeof createMessageStore
> | null>(null);
const fallbackStore = createMessageStore();

/** 每个软件窗口或独立预览拥有一条消息队列；页面卸载时撤掉它拥有的通知。 */
export function MessageProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createMessageStore);
  return (
    <MessageContext.Provider value={store}>
      {children}
      <MessageHost />
    </MessageContext.Provider>
  );
}

export function useMessage() {
  const store = useContext(MessageContext) ?? fallbackStore;
  const owner = useRef(Symbol("message"));
  const alive = useRef(true);
  useLayoutEffect(() => {
    const key = owner.current;
    alive.current = true;
    return () => {
      alive.current = false;
      store.dismissOwner(key);
    };
  }, [store]);
  return useMemo(() => {
    const show = (text: string, tone: ToastTone, action?: ToastAction) => {
      if (alive.current) store.show(owner.current, text, tone, action);
    };
    return {
      error: (text: string, action?: ToastAction) =>
        show(text, "error", action),
      info: (text: string, options?: Options) =>
        show(text, "info", options?.action),
      success: (text: string, options?: Options) =>
        show(text, "success", options?.action),
      dismiss: () => store.dismissOwner(owner.current),
    };
  }, [store]);
}

/** 把从服务或缓存读到的错误作为消息宣布，同一状态的重复渲染不会重复弹出。 */
export function useErrorMessage(
  text: string | null | undefined,
  key?: string | number,
) {
  const message = useMessage();
  useEffect(() => {
    if (text) message.error(text);
    else message.dismiss();
  }, [text, key, message]);
}

/** 已记录的失败可从原处重读，详细文本仍在全局消息中呈现。 */
export function ErrorDetailsButton({
  error,
  children,
  ...button
}: ButtonProps & { error: string }) {
  const message = useMessage();
  const t = useT();
  if (!children)
    return (
      <IconButton
        type="button"
        aria-label={t.common.errorDetails}
        title={t.common.errorDetails}
        {...button}
        onClick={(event) => {
          event.stopPropagation();
          message.error(error);
        }}
      >
        <AlertIcon className="button-icon" />
      </IconButton>
    );
  return (
    <Button
      type="button"
      variant="subtle"
      {...button}
      onClick={(event) => {
        event.stopPropagation();
        message.error(error);
      }}
    >
      {children}
    </Button>
  );
}

export function MessageHost() {
  const store = useContext(MessageContext) ?? fallbackStore;
  const current = useSyncExternalStore(
    store.subscribe,
    store.current,
    () => null,
  );
  return (
    <>
      <div className="sr-only" role="alert" aria-atomic="true">
        {current?.tone === "error" && (
          <span key={current.id}>{current.text}</span>
        )}
      </div>
      <div className="sr-only" role="status" aria-atomic="true">
        {current && current.tone !== "error" && (
          <span key={current.id}>{current.text}</span>
        )}
      </div>
      <Toast
        open={Boolean(current)}
        message={current?.text ?? ""}
        tone={current?.tone ?? "info"}
        revision={current?.id ?? 0}
        duration={current?.tone === "error" ? 7000 : 4000}
        {...(current?.action ? { action: current.action } : {})}
        announce={false}
        onDismiss={() => {
          if (current) store.dismiss(current.id);
        }}
      />
    </>
  );
}
