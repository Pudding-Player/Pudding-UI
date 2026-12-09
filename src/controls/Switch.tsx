import { useLayoutEffect, useRef } from "react";
import { LiquidFill } from "../LiquidFill";
import { cancelVisual, springPosition } from "../motion";
import "./Switch.css";

export interface SwitchProps {
  checked: boolean;
  onChange(checked: boolean): void;
  label: string;
  disabled?: boolean;
  className?: string;
  role?: "switch" | "menuitemcheckbox";
}

type Deformation = "stretch" | "squeeze" | "skew";

/** 白球的前缘、后缘各自弯曲，停稳时精确回到原来的正圆。 */
function knobOutline(stretch: number, squeeze: number, skew: number) {
  const rx = 10 * (1 + stretch + squeeze * 0.5);
  const ry = (10 / (1 + stretch * 1.35)) * (1 - squeeze);
  const left = 10 - rx * (1 - skew);
  const right = 10 + rx * (1 + skew);
  const top = 10 - ry;
  const bottom = 10 + ry;
  const k = 0.55228475;
  return [
    "M",
    left,
    10,
    "C",
    left,
    10 - ry * k,
    10 - (10 - left) * k,
    top,
    10,
    top,
    "C",
    10 + (right - 10) * k,
    top,
    right,
    10 - ry * k,
    right,
    10,
    "C",
    right,
    10 + ry * k,
    10 + (right - 10) * k,
    bottom,
    10,
    bottom,
    "C",
    10 - (10 - left) * k,
    bottom,
    left,
    10 + ry * k,
    left,
    10,
    "Z",
  ].join(" ");
}

/** 设置、扩展与托盘共用的开关。 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  className,
  role = "switch",
}: SwitchProps) {
  const knob = useRef<HTMLSpanElement>(null);
  const surface = useRef<SVGPathElement>(null);
  const positioned = useRef(false);
  const frame = useRef(0);
  const deformation = useRef<
    Record<Deformation, { position: number; velocity: number }>
  >({
    stretch: { position: 0, velocity: 0 },
    squeeze: { position: 0, velocity: 0 },
    skew: { position: 0, velocity: 0 },
  });

  useLayoutEffect(() => {
    const node = knob.current;
    const shape = surface.current;
    if (!node || !shape) return;
    const x = checked ? 14 : 0;
    if (!positioned.current) {
      positioned.current = true;
      node.style.transform = `translate3d(${x}px,0,0)`;
      return;
    }
    cancelAnimationFrame(frame.current);
    let moving = true;
    // 位移沿用项目弹簧，途中反向时保留当前位置与速度。
    void springPosition(node, { x, y: 0 }, { x, y: 0 }, { x: 0, y: 0 }).then(
      () => {
        moving = false;
      },
      () => {
        moving = false;
      },
    );

    const started = performance.now();
    let lastTime = started;
    let lastX = new DOMMatrixReadOnly(getComputedStyle(node).transform).m41;
    let lastSpeed = 0;

    const draw = (now: number) => {
      const dt = Math.max(0.001, (now - lastTime) / 1000);
      const currentX = new DOMMatrixReadOnly(getComputedStyle(node).transform)
        .m41;
      const speed = (currentX - lastX) / dt;
      const acceleration = (speed - lastSpeed) / dt;
      const launch = Math.max(0, 1 - (now - started) / 45) * 0.06;
      const landing = Math.min(
        0.08,
        Math.max(0, -speed * acceleration) / 500000,
      );
      const targets: Record<Deformation, number> = {
        stretch: Math.min(0.28, Math.abs(speed) / 500),
        squeeze: launch + landing,
        skew: Math.max(-1, Math.min(1, speed / 150)) * 0.12,
      };
      let settled = true;
      for (const key of ["stretch", "squeeze", "skew"] as const) {
        const channel = deformation.current[key];
        const delta = channel.position - targets[key];
        const impulse = channel.velocity + 38 * delta;
        const decay = Math.exp(-38 * dt);
        channel.position = targets[key] + (delta + impulse * dt) * decay;
        channel.velocity = (channel.velocity - 38 * impulse * dt) * decay;
        settled &&=
          Math.abs(channel.position) < 0.001 &&
          Math.abs(channel.velocity) < 0.02;
      }
      if (!moving && settled) {
        for (const channel of Object.values(deformation.current)) {
          channel.position = 0;
          channel.velocity = 0;
        }
        shape.setAttribute("d", knobOutline(0, 0, 0));
        frame.current = 0;
        return;
      }
      shape.setAttribute(
        "d",
        knobOutline(
          deformation.current.stretch.position,
          deformation.current.squeeze.position,
          deformation.current.skew.position,
        ),
      );
      lastX = currentX;
      lastTime = now;
      lastSpeed = speed;
      frame.current = requestAnimationFrame(draw);
    };
    frame.current = requestAnimationFrame(draw);
  }, [checked]);

  useLayoutEffect(() => {
    const node = knob.current;
    return () => {
      cancelAnimationFrame(frame.current);
      cancelVisual(node);
    };
  }, []);

  return (
    <button
      type="button"
      className={["switch", checked && "on", className]
        .filter(Boolean)
        .join(" ")}
      role={role}
      aria-label={label}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      data-liquid-control=""
      onClick={() => onChange(!checked)}
    >
      <LiquidFill interactive={checked && !disabled} />
      <span ref={knob} className="switch-knob" aria-hidden="true">
        <svg viewBox="0 0 20 20" focusable="false">
          <path ref={surface} d={knobOutline(0, 0, 0)} />
        </svg>
      </span>
    </button>
  );
}
