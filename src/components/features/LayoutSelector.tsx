import { Columns2, Rows2 } from "lucide-react";
import type { LayoutMode } from "@/types";

interface LayoutSelectorProps {
  value: LayoutMode;
  onChange: (mode: LayoutMode) => void;
}

export default function LayoutSelector({ value, onChange }: LayoutSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <LayoutButton
        active={value === "horizontal"}
        onClick={() => onChange("horizontal")}
        icon={<Columns2 className="size-4" />}
        label="Side by Side"
      />
      <LayoutButton
        active={value === "vertical"}
        onClick={() => onChange("vertical")}
        icon={<Rows2 className="size-4" />}
        label="Stacked"
      />
    </div>
  );
}

function LayoutButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200"
      style={{
        background: active ? "rgba(6, 214, 160, 0.12)" : "var(--bg-surface)",
        color: active ? "var(--color-primary)" : "var(--text-subtle)",
        border: `1.5px solid ${active ? "var(--color-primary)" : "var(--border-default)"}`,
        boxShadow: active ? "var(--glow-primary)" : "none",
      }}
    >
      {icon}
      {label}
    </button>
  );
}
