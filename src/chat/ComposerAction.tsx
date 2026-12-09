import type { ButtonHTMLAttributes } from "react";
import { composerShapes } from "../icons/composer-shapes";
import { LiquidFill } from "../LiquidFill";
import "./ComposerAction.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  action?: keyof typeof composerShapes;
  pending?: boolean;
};

/** The composer uses the same circular action for sending and interrupting a run. */
export function ComposerAction({
  action,
  pending = false,
  className,
  children,
  disabled,
  ...props
}: Props) {
  return (
    <button
      type="button"
      {...props}
      className={["send-action", className].filter(Boolean).join(" ")}
      disabled={disabled || pending}
      aria-busy={pending || props["aria-busy"]}
      data-action={action}
      data-pending={pending || undefined}
      data-liquid-control=""
    >
      <LiquidFill interactive={!disabled || pending} />
      {children ??
        (action && (
          <span className="composer-action-icon" aria-hidden="true">
            <svg
              className="composer-action-symbol"
              viewBox="0 0 24 24"
              focusable="false"
            >
              <path d={composerShapes[action]} fill="currentColor" />
            </svg>
            <span className="composer-action-progress" />
          </span>
        ))}
    </button>
  );
}
