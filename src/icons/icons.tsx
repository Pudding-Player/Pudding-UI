import type { ReactNode } from "react";
import { composerShapes } from "./composer-shapes";

/** A 24 px family with rounded silhouettes and matching soft stroke terminals. */
type IconProps = { className?: string };

function Svg({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function SidebarIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.2" y="4" width="17.6" height="16" rx="4.5" />
      <path d="M9.5 4v16" />
    </Svg>
  );
}

export function CloseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m6.5 6.5 11 11m0-11-11 11" />
    </Svg>
  );
}

export function SearchIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="10.7" cy="10.7" r="6.5" />
      <path d="m15.5 15.5 4.3 4.3" />
    </Svg>
  );
}

export function ChatIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        d="M9 4.5h7a4.5 4.5 0 0 1 4.5 4.5v4a4.5 4.5 0 0 1-4.5 4.5H9.5
      L5.8 20a.85.85 0 0 1-1.3-.7V9A4.5 4.5 0 0 1 9 4.5Z"
      />
    </Svg>
  );
}

export function HistoryIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.5 6h15m-15 6h15m-15 6H14" />
    </Svg>
  );
}

export function BridgeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 7V4m6 3V4M8 7h8a2 2 0 0 1 2 2v2.5a6 6 0 0 1-12 0V9a2 2 0 0 1 2-2Zm4 10.5V21" />
    </Svg>
  );
}

export function ModelIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m13.2 3.9 5.8 3.3a2.4 2.4 0 0 1 1.2 2.1v5.4a2.4 2.4 0 0 1-1.2 2.1l-5.8 3.3a2.4 2.4 0 0 1-2.4 0L5 16.8a2.4 2.4 0 0 1-1.2-2.1V9.3A2.4 2.4 0 0 1 5 7.2l5.8-3.3a2.4 2.4 0 0 1 2.4 0Z" />
      <path d="m4.1 8 6.7 3.8a2.4 2.4 0 0 0 2.4 0L19.9 8M12 12.3v8.1" />
    </Svg>
  );
}

export function PluginIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8.2 7V5.7a2.3 2.3 0 0 1 4.6 0V7H15a2.5 2.5 0 0 1 2.5 2.5v1h.8a2.3 2.3 0 0 1 0 4.6h-.8v2.4A2.5 2.5 0 0 1 15 20H6a2.5 2.5 0 0 1-2.5-2.5V15h1a2.2 2.2 0 0 0 0-4.4h-1V9.5A2.5 2.5 0 0 1 6 7h2.2Z" />
    </Svg>
  );
}

export function SettingsIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        d="M10 3.5h4l.6 2.1q.1.5.6.8l1 .6q.5.3 1 .2l2.1-.5 2 3.5-1.5 1.6q-.4.4-.4.9v1.2q0 .5.4.9l1.5 1.6-2 3.5-2.1-.5q-.5-.1-1 .2l-1 .6q-.5.3-.6.8L14 23h-4l-.6-2.1q-.1-.5-.6-.8l-1-.6q-.5-.3-1-.2l-2.1.5-2-3.5 1.5-1.6q.4-.4.4-.9v-1.2q0-.5-.4-.9l-1.5-1.6 2-3.5 2.1.5q.5.1 1-.2l1-.6q.5-.3.6-.8L10 3.5Z"
        transform="translate(0 -1.2) scale(1 .96)"
      />
      <circle cx="12" cy="11.6" r="3.2" />
    </Svg>
  );
}

export function HelpIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.3 9.2a2.7 2.7 0 1 1 4 2.4q-1.3.7-1.3 2.1M12 17h.01" />
    </Svg>
  );
}

export function ClockIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 6.8v4.7q0 .8.7 1.2l3 1.8" />
    </Svg>
  );
}

export function CalendarIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.8" y="5" width="16.4" height="15.5" rx="4" />
      <path d="M8 3.5v4m8-4v4M4 10h16M8 14h1.5m5-0H16m-8 3h1.5" />
    </Svg>
  );
}

export function SunIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 3.2V5m0 14v1.8M3.2 12H5m14 0h1.8M5.8 5.8 7 7m10 10 1.2 1.2m0-12.4L17 7M7 17l-1.2 1.2" />
    </Svg>
  );
}

export function MoonIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        d="M10.3 3.8a.7.7 0 0 1 .6 1.1A7.2 7.2 0 0 0 19 15.4a.7.7 0 0 1 .9.9
      A8.6 8.6 0 1 1 10.3 3.8Z"
      />
    </Svg>
  );
}

export function ChevronIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m14.5 6.5-4.7 4.7a1.1 1.1 0 0 0 0 1.6l4.7 4.7" />
    </Svg>
  );
}

export function FolderIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3.5 8V7a3 3 0 0 1 3-3h2.2q1.3 0 2 1l.7.9q.5.6 1.3.6h4.8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8Z" />
      <path d="M3.7 8h4.5q1 0 1.6.8l.8 1q.6.7 1.5.7h8.1" />
    </Svg>
  );
}

export function PlusIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" strokeWidth="2.2" />
    </Svg>
  );
}

export function SendIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d={composerShapes.send} fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function RefreshIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M20 12a8 8 0 1 1-3-6.2M20 4.2v2.9a1.3 1.3 0 0 1-1.3 1.3h-2.9" />
    </Svg>
  );
}

export function StopIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d={composerShapes.stop} fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function AlertIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m13.7 4.7 7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3l7-12.1a2 2 0 0 1 3.4 0Z" />
      <path d="M12 9.5v4.2m0 3h.01" />
    </Svg>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m5.5 12.5 3 3q1 1 2-.1l8-8.4" />
    </Svg>
  );
}

export function CopyIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="8" y="8" width="12" height="13" rx="3.4" />
      <path d="M15.5 8V6.5a3 3 0 0 0-3-3H6.8a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3H8" />
    </Svg>
  );
}

export function MoreIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function GripIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {[6, 12, 18].map((y) => (
        <path key={y} d={`M9 ${y}h.01m6 0h.01`} strokeWidth="2.5" />
      ))}
    </Svg>
  );
}

export function PowerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 3.5v8m-5-5a7.7 7.7 0 1 0 10 0" />
    </Svg>
  );
}

export function EyeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3.4 11.4C5.5 8 8.4 6 12 6s6.5 2 8.6 5.4a1 1 0 0 1 0 1.2C18.5 16 15.6 18 12 18s-6.5-2-8.6-5.4a1 1 0 0 1 0-1.2Z" />
      <circle cx="12" cy="12" r="2.6" />
    </Svg>
  );
}

export function EyeOffIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.5 4.5l15 15M10 6.2a10 10 0 0 1 2-.2c3.6 0 6.5 2 8.6 5.4a1 1 0 0 1 0 1.2 13 13 0 0 1-2.4 2.8M6.5 8.4a14 14 0 0 0-3.1 3 1 1 0 0 0 0 1.2C5.5 16 8.4 18 12 18a9.5 9.5 0 0 0 3.5-.7m-5.8-6.1a2.6 2.6 0 0 0 3.1 3.1" />
    </Svg>
  );
}

export function PinIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9.5 4h5a1 1 0 0 1 1 1.2l-.5 3.5q-.1.8.5 1.3l2 2q.8.8-.4.8H6.9q-1.2 0-.4-.8l2-2q.6-.5.5-1.3L8.5 5.2A1 1 0 0 1 9.5 4Z" />
      <path d="M12 13v7" />
    </Svg>
  );
}

export function PlayIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 5.8a1.3 1.3 0 0 1 2-.9l8 5.7a1.7 1.7 0 0 1 0 2.8l-8 5.7a1.3 1.3 0 0 1-2-.9V5.8Z" />
    </Svg>
  );
}

export function ToolIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M14.1 4.3a5.3 5.3 0 0 1 5.9 6.9q-.3.9-1.3 1.2l-3.4.8-6.1 6.1a2.5 2.5 0 0 1-3.5-3.5l6.1-6.1.8-3.4q.3-1 1.2-1.3" />
      <path d="m14.4 4.4 1 4.2 4.2 1" />
    </Svg>
  );
}

export function PanelIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.2" y="4.5" width="17.6" height="15" rx="4.3" />
      <path d="M14.8 4.5v15" />
    </Svg>
  );
}

export function TrashIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        strokeWidth="2"
        d="M3.5 6.5h17M8.5 6.5V5.4A2.4 2.4 0 0 1 10.9 3h2.2a2.4 2.4 0 0 1 2.4 2.4v1.1
        M5 6.5l.7 10.7A4 4 0 0 0 9.7 21h4.6a4 4 0 0 0 4-3.8L19 6.5M10 11v5.5m4-5.5v5.5"
      />
    </Svg>
  );
}

export function EditIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        strokeWidth="2"
        d="M15.3 4.2a3.2 3.2 0 0 1 4.5 4.5L9.7 18.8a4 4 0 0 1-1.9 1.1l-3.2.8a1.1 1.1 0 0 1-1.3-1.3l.8-3.2a4 4 0 0 1 1.1-1.9L15.3 4.2ZM13.2 6.3l4.5 4.5"
      />
    </Svg>
  );
}
