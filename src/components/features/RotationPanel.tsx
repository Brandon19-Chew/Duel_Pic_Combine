import { useState } from "react";
import { RotateCw } from "lucide-react";

interface RotationPanelProps {
  label: string;
  rotation: number;
  onChange: (rotation: number) => void;
  defaultExpanded?: boolean;
}

const PRESETS = [
  { label: "0°", value: 0 },
  { label: "90°", value: 90 },
  { label: "180°", value: 180 },
  { label: "270°", value: 270 },
];

export default function RotationPanel({
  label,
  rotation,
  onChange,
  defaultExpanded = false,
}: RotationPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isActive = rotation !== 0;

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
          <RotateCw className="size-4" style={{ color: "var(--color-primary)" }} />
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
            {label}
          </span>
          {isActive && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              style={{ background: "rgba(6, 214, 160, 0.12)", color: "var(--color-primary)" }}
            >
              {rotation}°
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </button>

      {expanded && (
        <div className="p-4 flex flex-col gap-3">
          {/* Preset buttons */}
          <div>
            <label
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Quick Rotate
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {PRESETS.map((preset) => {
                const active = rotation === preset.value;
                return (
                  <button
                    key={preset.value}
                    onClick={() => onChange(preset.value)}
                    className="rounded-lg px-2 py-2 text-xs font-medium transition-all duration-150 text-center"
                    style={{
                      background: active ? "rgba(6, 214, 160, 0.12)" : "var(--bg-surface)",
                      color: active ? "var(--color-primary)" : "var(--text-subtle)",
                      border: `1px solid ${active ? "var(--color-primary)" : "var(--border-default)"}`,
                      boxShadow: active ? "var(--glow-primary)" : "none",
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Free rotation slider */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                className="text-[10px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Free Rotation
              </label>
              <span
                className="text-[10px] tabular-nums font-medium"
                style={{ color: isActive ? "var(--color-primary)" : "var(--text-muted)" }}
              >
                {rotation}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={rotation}
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-full accent-[#06D6A0]"
              style={{ height: 4 }}
            />
          </div>

          {/* Visual preview */}
          <div className="flex items-center justify-center pt-1">
            <div
              className="relative flex items-center justify-center"
              style={{ width: 64, height: 64 }}
            >
              {/* Background reference square */}
              <div
                className="absolute inset-0 rounded-md"
                style={{ border: "1px dashed var(--border-default)" }}
              />
              {/* Rotated indicator */}
              <div
                className="size-10 rounded-md transition-transform duration-200"
                style={{
                  background: "rgba(6, 214, 160, 0.15)",
                  border: "2px solid var(--color-primary)",
                  transform: `rotate(${rotation}deg)`,
                }}
              />
            </div>
          </div>

          {/* Reset */}
          {isActive && (
            <button
              onClick={() => onChange(0)}
              className="mt-1 rounded-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-all self-end"
              style={{
                background: "var(--bg-base)",
                color: "var(--semantic-error)",
                border: "1px solid var(--border-default)",
              }}
            >
              Reset Rotation
            </button>
          )}
        </div>
      )}
    </div>
  );
}
