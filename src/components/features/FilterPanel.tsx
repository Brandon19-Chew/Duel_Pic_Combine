import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { ImageFilters } from "@/types";
import { DEFAULT_FILTERS, FILTER_PRESETS } from "@/types";

interface FilterPanelProps {
  label: string;
  filters: ImageFilters;
  onChange: (filters: ImageFilters) => void;
  defaultExpanded?: boolean;
}

interface FilterSliderDef {
  key: keyof ImageFilters;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultVal: number;
}

const SLIDERS: FilterSliderDef[] = [
  { key: "brightness", label: "Brightness", min: 0, max: 200, step: 1, unit: "%", defaultVal: 100 },
  { key: "contrast", label: "Contrast", min: 0, max: 200, step: 1, unit: "%", defaultVal: 100 },
  { key: "saturate", label: "Saturate", min: 0, max: 200, step: 1, unit: "%", defaultVal: 100 },
  { key: "grayscale", label: "Grayscale", min: 0, max: 100, step: 1, unit: "%", defaultVal: 0 },
  { key: "sepia", label: "Sepia", min: 0, max: 100, step: 1, unit: "%", defaultVal: 0 },
  { key: "blur", label: "Blur", min: 0, max: 20, step: 0.5, unit: "px", defaultVal: 0 },
];

function isDefault(filters: ImageFilters): boolean {
  return (
    filters.grayscale === 0 &&
    filters.sepia === 0 &&
    filters.brightness === 100 &&
    filters.contrast === 100 &&
    filters.blur === 0 &&
    filters.saturate === 100
  );
}

function matchesPreset(filters: ImageFilters, preset: ImageFilters): boolean {
  return (
    filters.grayscale === preset.grayscale &&
    filters.sepia === preset.sepia &&
    filters.brightness === preset.brightness &&
    filters.contrast === preset.contrast &&
    filters.blur === preset.blur &&
    filters.saturate === preset.saturate
  );
}

export default function FilterPanel({
  label,
  filters,
  onChange,
  defaultExpanded = false,
}: FilterPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showSliders, setShowSliders] = useState(false);
  const hasFilters = !isDefault(filters);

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
          <SlidersHorizontal className="size-4" style={{ color: "var(--color-primary)" }} />
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
            {label}
          </span>
          {hasFilters && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              style={{ background: "rgba(6, 214, 160, 0.12)", color: "var(--color-primary)" }}
            >
              Active
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </button>

      {expanded && (
        <div className="p-4 flex flex-col gap-3">
          {/* Presets grid */}
          <div>
            <label
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Presets
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {FILTER_PRESETS.map((preset) => {
                const active = matchesPreset(filters, preset.filters);
                return (
                  <button
                    key={preset.label}
                    onClick={() => onChange({ ...preset.filters })}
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

          {/* Toggle advanced sliders */}
          <button
            onClick={() => setShowSliders(!showSliders)}
            className="flex items-center gap-2 text-xs font-medium transition-colors self-start"
            style={{ color: "var(--color-primary)" }}
          >
            <SlidersHorizontal className="size-3" />
            {showSliders ? "Hide Manual Controls" : "Manual Controls"}
          </button>

          {/* Fine-tune sliders */}
          {showSliders && (
            <div className="flex flex-col gap-2.5 rounded-lg p-3" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
              {SLIDERS.map((s) => (
                <div key={s.key}>
                  <div className="mb-0.5 flex items-center justify-between">
                    <label
                      className="text-[10px] font-medium uppercase tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {s.label}
                    </label>
                    <span
                      className="text-[10px] tabular-nums font-medium"
                      style={{
                        color: filters[s.key] !== s.defaultVal ? "var(--color-primary)" : "var(--text-muted)",
                      }}
                    >
                      {s.key === "blur" ? filters[s.key].toFixed(1) : filters[s.key]}
                      {s.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={filters[s.key]}
                    onChange={(e) => onChange({ ...filters, [s.key]: Number(e.target.value) })}
                    className="w-full accent-[#06D6A0]"
                    style={{ height: 4 }}
                  />
                </div>
              ))}

              {/* Reset button */}
              {hasFilters && (
                <button
                  onClick={() => onChange({ ...DEFAULT_FILTERS })}
                  className="mt-1 rounded-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-all self-end"
                  style={{
                    background: "var(--bg-base)",
                    color: "var(--semantic-error)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
