import { GAP_OPTIONS, BACKGROUND_COLORS } from "@/constants/config";
import type { CombineSettings } from "@/types";

interface SettingsPanelProps {
  settings: CombineSettings;
  onChange: (settings: CombineSettings) => void;
}

export default function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <SettingGroup label="Gap">
        <div className="flex gap-1.5">
          {GAP_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...settings, gap: opt.value })}
              className="rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150"
              style={{
                background: settings.gap === opt.value ? "rgba(6, 214, 160, 0.12)" : "var(--bg-surface)",
                color: settings.gap === opt.value ? "var(--color-primary)" : "var(--text-subtle)",
                border: `1px solid ${settings.gap === opt.value ? "var(--color-primary)" : "var(--border-default)"}`,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </SettingGroup>

      <SettingGroup label="Background">
        <div className="flex gap-2">
          {BACKGROUND_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => onChange({ ...settings, backgroundColor: c.value })}
              className="size-7 rounded-md transition-all duration-150"
              title={c.label}
              aria-label={`Background: ${c.label}`}
              style={{
                background: c.value === "transparent"
                  ? "repeating-conic-gradient(#808080 0% 25%, #c0c0c0 0% 50%) 50% / 10px 10px"
                  : c.value,
                border: `2px solid ${settings.backgroundColor === c.value ? "var(--color-primary)" : "var(--border-default)"}`,
                boxShadow: settings.backgroundColor === c.value ? "var(--glow-primary)" : "none",
              }}
            />
          ))}
        </div>
      </SettingGroup>
    </div>
  );
}

function SettingGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      {children}
    </div>
  );
}
