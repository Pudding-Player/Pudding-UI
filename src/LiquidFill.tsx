import { useEffect, useId, useRef } from "react";
import "./liquid-fill.css";

const WIDTH = 136;
const HEIGHT = 44;

const REST_REGIONS = [
  "M-24-20 H54 C68-9 45 1 51 12 C57 23 35 16 28 29 C16 43 2 22-24 37Z",
  "M78 64 C73 48 88 48 91 35 C95 22 108 34 112 17 C117 4 127 19 148 6 L160 64Z",
];
const HOVER_REGIONS = [
  "M-24-20 H154 C154 18 127 8 113 31 C94 48 85 10 64 13 C43 16 23 31-24 26Z",
  "M-30 64 C-30 48-16 42-5 38 C15 31 4 19 28 21 C52 24 60 49 75 58 L80 64Z",
];

/** Both pigment regions move continuously from their fixed, irregular layout. */
function pigmentRegion(region: number, progress: number) {
  const end = HOVER_REGIONS[region]!.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  let index = 0;
  return REST_REGIONS[region]!.replace(/-?\d+(?:\.\d+)?/g, (value) => {
    const from = Number(value);
    const to = end[index++]!;
    return " " + String(Number((from + (to - from) * progress).toFixed(3)));
  });
}

/** Shared SVG pigment and velocity-preserving hover motion for colored controls. */
export function LiquidFill({ interactive = true }: { interactive?: boolean }) {
  const id = useId();
  const root = useRef<SVGSVGElement>(null);
  const pigment = useRef<SVGGElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);

  useEffect(() => {
    const control = root.current?.closest<HTMLElement>("[data-liquid-control]");
    const regions = pigment.current?.querySelectorAll("path");
    const softness = blur.current;
    if (!regions?.length || !softness) return;
    let progress = 0;
    let velocity = 0;
    let target = 0;
    let frame = 0;
    let pointerInside = control?.matches(":hover") ?? false;
    const paint = (value: number) => {
      progress = value;
      regions.forEach((region, index) => {
        region.setAttribute("d", pigmentRegion(index, value));
      });
      softness.setAttribute("stdDeviation", String(12 - 9 * value));
    };
    paint(0);
    if (!interactive || !control) return;

    const update = () => {
      const next =
        !control.matches(":disabled, [aria-disabled='true']") && pointerInside
          ? 1
          : 0;
      if (next === target) return;
      target = next;
      cancelAnimationFrame(frame);
      const displacement = progress - next;
      const speed = velocity;
      const damping = next === 1 ? 28 : 31;
      const impulse = speed + damping * displacement;
      const started = performance.now();
      const tick = (now: number) => {
        const seconds = Math.max(0, now - started) / 1000;
        const decay = Math.exp(-damping * seconds);
        const position = next + (displacement + impulse * seconds) * decay;
        velocity = (speed - damping * impulse * seconds) * decay;
        if (
          seconds > 0.4 ||
          (Math.abs(position - next) < 0.004 && Math.abs(velocity) < 0.12)
        ) {
          velocity = 0;
          paint(next);
          return;
        }
        paint(Math.max(0, Math.min(1, position)));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerInside = true;
      update();
    };
    const leave = () => {
      pointerInside = false;
      update();
    };
    control.addEventListener("pointerenter", enter);
    control.addEventListener("pointerleave", leave);
    update();
    return () => {
      cancelAnimationFrame(frame);
      control.removeEventListener("pointerenter", enter);
      control.removeEventListener("pointerleave", leave);
      paint(0);
    };
  }, [interactive]);

  return (
    <span className="liquid-fill" aria-hidden="true">
      <svg
        ref={root}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <filter
            id={`${id}-fusion`}
            x="-35"
            y="-25"
            width="206"
            height="94"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur ref={blur} stdDeviation="12" />
          </filter>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="var(--liquid-base-end)" />
        {/* A single authored, irregular layout shared by every instance and viewport. */}
        <g
          ref={pigment}
          fill="var(--liquid-base-start)"
          filter={`url(#${id}-fusion)`}
        >
          <path d={pigmentRegion(0, 0)} />
          <path d={pigmentRegion(1, 0)} />
        </g>
      </svg>
    </span>
  );
}
