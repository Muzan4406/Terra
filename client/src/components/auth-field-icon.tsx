import type { LucideIcon } from "lucide-react";

interface AuthFieldIconProps {
  icon: LucideIcon;
}

export function AuthFieldIcon({ icon: Icon }: AuthFieldIconProps) {
  return (
    <span
      aria-hidden="true"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-border bg-card text-primary shadow-sm"
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
    </span>
  );
}