import { useState } from "react";
import { Plus, Trash2, Type, GripVertical } from "lucide-react";
import type { TextOverlay } from "@/types";
import { TEXT_COLORS, TEXT_FONTS } from "@/types";

interface TextOverlayPanelProps {
  overlays: TextOverlay[];
  onChange: (overlays: TextOverlay[]) => void;
  activeId: string | null;
  onSelect: (id: string | null) => void;
}

export default function TextOverlayPanel({ overlays, onChange, activeId, onSelect }: TextOverlayPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const addOverlay = () => {
    const newOverlay: TextOverlay = {
      id: crypto.randomUUID(),
      text: "Your text here",
      x: 0.5,
      y: 0.5,
      fontSize: 32,
      color: "#FFFFFF",
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 600,
      opacity: 1,
    };
    onChange([...overlays, newOverlay]);
    onSelect(newOverlay.id);
  };

  const updateOverlay = (id: string, updates: Partial<TextOverlay>) => {
    onChange(overlays.map((o) => (o.id === id ? { ...o, ...updates } : o)));
  };

  const removeOverlay = (id: string) => {
    onChange(overlays.filter((o) => o.id !== id));
    if (activeId === id) onSelect(null);
  };

  const active = overlays.find((o) => o.id === activeId);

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
          <Type className="size-4" style={{ color: "var(--color-primary)" }} />
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
            Text Overlay
          </span>
          {overlays.length > 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              style={{ background: "rgba(6, 214, 160, 0.12)", color: "var(--color-primary)" }}
            >
              {overlays.length}
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </button>

      {expanded && (
        <div className="p-4 flex flex-col gap-3">
          {/* Text items list */}
          {overlays.map((overlay) => (
            <div
              key={overlay.id}
              onClick={() => onSelect(overlay.id)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-all duration-150"
              style={{
                background: activeId === overlay.id ? "rgba(6, 214, 160, 0.08)" : "var(--bg-surface)",
                border: `1px solid ${activeId === overlay.id ? "var(--color-primary)" : "var(--border-default)"}`,
              }}
            >
              <GripVertical className="size-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
              <div
                className="size-3 shrink-0 rounded-full border"
                style={{ background: overlay.color, borderColor: "var(--border-default)" }}
              />
              <span className="flex-1 truncate text-xs font-medium" style={{ color: "var(--text-default)" }}>
                {overlay.text || "Empty text"}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeOverlay(overlay.id);
                }}
                className="flex size-6 items-center justify-center rounded transition-colors shrink-0"
                style={{ color: "var(--semantic-error)" }}
                aria-label="Remove text"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}

          {/* Add button */}
          <button
            onClick={addOverlay}
            className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all duration-200"
            style={{
              background: "var(--bg-surface)",
              color: "var(--color-primary)",
              border: "1px dashed var(--color-primary)",
            }}
          >
            <Plus className="size-3.5" />
            Add Text
          </button>

          {/* Active text editor */}
          {active && (
            <div className="flex flex-col gap-3 rounded-lg p-3 mt-1" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
              {/* Text input */}
              <div>
                <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Text
                </label>
                <input
                  type="text"
                  value={active.text}
                  onChange={(e) => updateOverlay(active.id, { text: e.target.value })}
                  className="w-full rounded-md px-3 py-2 text-sm outline-none transition-colors"
                  style={{
                    background: "var(--bg-base)",
                    color: "var(--text-default)",
                    border: "1px solid var(--border-default)",
                  }}
                  placeholder="Enter text..."
                />
              </div>

              {/* Font family */}
              <div>
                <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Font
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_FONTS.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => updateOverlay(active.id, { fontFamily: f.value })}
                      className="rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150"
                      style={{
                        fontFamily: f.value,
                        background: active.fontFamily === f.value ? "rgba(6, 214, 160, 0.12)" : "var(--bg-base)",
                        color: active.fontFamily === f.value ? "var(--color-primary)" : "var(--text-subtle)",
                        border: `1px solid ${active.fontFamily === f.value ? "var(--color-primary)" : "var(--border-default)"}`,
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font size */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Size
                  </label>
                  <span className="text-[10px] tabular-nums font-medium" style={{ color: "var(--color-primary)" }}>
                    {active.fontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={120}
                  step={1}
                  value={active.fontSize}
                  onChange={(e) => updateOverlay(active.id, { fontSize: Number(e.target.value) })}
                  className="w-full accent-[#06D6A0]"
                  style={{ height: 4 }}
                />
              </div>

              {/* Font weight */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Weight
                  </label>
                  <span className="text-[10px] tabular-nums font-medium" style={{ color: "var(--color-primary)" }}>
                    {active.fontWeight}
                  </span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={900}
                  step={100}
                  value={active.fontWeight}
                  onChange={(e) => updateOverlay(active.id, { fontWeight: Number(e.target.value) })}
                  className="w-full accent-[#06D6A0]"
                  style={{ height: 4 }}
                />
              </div>

              {/* Opacity */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Opacity
                  </label>
                  <span className="text-[10px] tabular-nums font-medium" style={{ color: "var(--color-primary)" }}>
                    {Math.round(active.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={active.opacity}
                  onChange={(e) => updateOverlay(active.id, { opacity: Number(e.target.value) })}
                  className="w-full accent-[#06D6A0]"
                  style={{ height: 4 }}
                />
              </div>

              {/* Color */}
              <div>
                <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Color
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateOverlay(active.id, { color: c })}
                      className="size-6 rounded-md transition-all duration-150"
                      style={{
                        background: c,
                        border: `2px solid ${active.color === c ? "var(--color-primary)" : "var(--border-default)"}`,
                        boxShadow: active.color === c ? "var(--glow-primary)" : "none",
                      }}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                  <label className="relative size-6 cursor-pointer">
                    <input
                      type="color"
                      value={active.color}
                      onChange={(e) => updateOverlay(active.id, { color: e.target.value })}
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

              {/* Position hint */}
              <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Drag the text directly on the preview to reposition it.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
