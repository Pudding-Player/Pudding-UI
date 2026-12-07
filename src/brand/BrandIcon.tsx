import avatar from "./avatar.svg";

type IconProps = { className?: string };

export function BrandIcon({ className }: IconProps) {
  return (
    <img
      src={avatar}
      width={256}
      height={256}
      alt=""
      draggable={false}
      className={className ? `app-brand-icon ${className}` : "app-brand-icon"}
    />
  );
}
