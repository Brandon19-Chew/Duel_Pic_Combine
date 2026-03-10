import { useState } from "react";
import { Frame } from "lucide-react";
import type { BorderSettings } from "@/types";
import { BORDER_COLORS } from "@/types";

interface BorderControlPanelProps {
  label: string;
  border: BorderSettings;
  onChange: (border: BorderSettings) => void;
  defaultExpanded?: boolean;
}

export default function BorderControlPanel({
  label,
  border,
  onChange,
  defaultExpanded = false,
}: BorderControlPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors"
        style={{ borderBottom: expanded ? "1px solid var(--border-default)" : "none" }}
      >
        <div className="flex items-center gap-2">
          <Frame className="size-4" style={{ color: "var(--color-primary)" }} />
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
            {label}
          </span>
          {border.thickness > 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              style={{ background: "rgba(6, 214, 160, 0.12)", color: "var(--color-primary)" }}
            >
              {border.thickness}px
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </button>

      {expanded && (
        <div className="p-4 flex flex-col gap-3">
          {/* Thickness */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                className="text-[10px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Thickness
              </label>
              <span
                className="text-[10px] tabular-nums font-medium"
                style={{ color: "var(--color-primary)" }}
              >
                {border.thickness}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={border.thickness}
              onChange={(e) => onChange({ ...border, thickness: Number(e.target.value) })}
              className="w-full accent-[#06D6A0]"
              style={{ height: 4 }}
            />
          </div>

          {/* Radius */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                className="text-[10px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Corner Radius
              </label>
              <span
                className="text-[10px] tabular-nums font-medium"
                style={{ color: "var(--color-primary)" }}
              >
                {border.radius}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={1}
              value={border.radius}
              onChange={(e) => onChange({ ...border, radius: Number(e.target.value) })}
              className="w-full accent-[#06D6A0]"
              style={{ height: 4 }}
            />
          </div>

          {/* Color */}
          <div>
            <label
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Border Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {BORDER_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onChange({ ...border, color: c })}
                  className="size-6 rounded-md transition-all duration-150"
                  style={{
                    background: c,
                    border: `2px solid ${border.color === c ? "var(--color-primary)" : "var(--border-default)"}`,
                    boxShadow: border.color === c ? "var(--glow-primary)" : "none",
                  }}
                  aria-label={`Border color ${c}`}
                />
              ))}
              <label className="relative size-6 cursor-pointer">
                <input
                  type="color"
                  value={border.color}
                  onChange={(e) => onChange({ ...border, color: e.target.value })}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
                <div
                  className="size-full rounded-md flex items-center justify-center text-[10px] font-bold"
                  style={{
                    background: "var(--bg-base)",
                    border: "1px dashed var(--border-default)",
                    color: "var(--text-muted)",
                  }}
                >
                  +
                </div>
              </label>
            </div>
          </div>

          {/* Quick preview */}
          {border.thickness > 0 && (
            <div className="flex items-center justify-center pt-1">
              <div
                className="size-16"
                style={{
                  background: "var(--bg-surface)",
                  border: `${Math.min(border.thickness, 6)}px solid ${border.color}`,
                  borderRadius: `${Math.min(border.radius, 20)}px`,
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
