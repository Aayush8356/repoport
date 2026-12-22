type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function Asterisk({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowUpRight({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function ArrowDown({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}

export function ArrowUp({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

export function Download({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
    </svg>
  );
}

export function Eye({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

export function Close({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function Menu({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

export function Check({ className }: IconProps) {
  return (
    <svg className={className} {...base} strokeWidth={2.2}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function Plus({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function Trash({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12h9.4l.8-12M10 11v4.5M14 11v4.5" />
    </svg>
  );
}

export function Upload({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14" />
    </svg>
  );
}

export function ChevronUp({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="m6 14 6-6 6 6" />
    </svg>
  );
}

export function ChevronDown({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="m6 10 6 6 6-6" />
    </svg>
  );
}
