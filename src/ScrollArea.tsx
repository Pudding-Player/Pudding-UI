import type { ComponentPropsWithRef } from "react";
import "./ScrollArea.css";

type ScrollAreaProps = ComponentPropsWithRef<"div"> & {
  viewportClassName?: string;
};

/** 将原生滚动条放在容器内沿；事件、ref 和无障碍属性属于滚动视口。 */
export function ScrollArea({
  className,
  viewportClassName,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      className={["sd-scroll-area", className].filter(Boolean).join(" ")}
      data-ui="scroll-area"
    >
      <div
        {...props}
        className={["sd-scroll-viewport", viewportClassName]
          .filter(Boolean)
          .join(" ")}
        data-ui="scroll-viewport"
      />
    </div>
  );
}
