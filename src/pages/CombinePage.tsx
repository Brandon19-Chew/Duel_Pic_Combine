import { useState, useCallback, useRef } from "react";
import { Download, RotateCcw, Sparkles, ArrowRight, Undo2, Redo2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useHistory } from "@/hooks/useHistory";
import ImageUploadZone from "@/components/features/ImageUploadZone";
import LayoutSelector from "@/components/features/LayoutSelector";
import SettingsPanel from "@/components/features/SettingsPanel";
import CombinePreview from "@/components/features/CombinePreview";
import CropModal from "@/components/features/CropModal";
import TextOverlayPanel from "@/components/features/TextOverlayPanel";
import BorderControlPanel from "@/components/features/BorderControlPanel";
import FilterPanel from "@/components/features/FilterPanel";
import RotationPanel from "@/components/features/RotationPanel";
import { DEFAULT_SETTINGS } from "@/constants/config";
import type { UploadedImage, EditableState } from "@/types";
import { DEFAULT_BORDER, DEFAULT_FILTERS } from "@/types";

const INITIAL_STATE: EditableState = {
  image1: null,
  image2: null,
  filters1: { ...DEFAULT_FILTERS },
  filters2: { ...DEFAULT_FILTERS },
  border1: { ...DEFAULT_BORDER },
  border2: { ...DEFAULT_BORDER },
  rotation1: 0,
  rotation2: 0,
  textOverlays: [],
  activeTextId: null,
  settings: DEFAULT_SETTINGS,
};

export default function CombinePage() {
  const { toast } = useToast();
  const history = useHistory<EditableState>(INITIAL_STATE);
  const s = history.state;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cropTarget, setCropTarget] = useState<1 | 2 | null>(null);

  const bothReady = s.image1 !== null && s.image2 !== null;

  const pushState = useCallback(
    (partial: Partial<EditableState>) => {
      history.set({ ...history.state, ...partial });
    },
    [history]
  );

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  const handleTextMove = useCallback(
    (id: string, x: number, y: number) => {
      const newOverlays = history.state.textOverlays.map((o) =>
        o.id === id ? { ...o, x, y } : o
      );
      history.set({ ...history.state, textOverlays: newOverlays });
    },
    [history]
  );

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const isPng = s.settings.backgroundColor === "transparent";
    const mimeType = isPng ? "image/png" : "image/jpeg";
    const ext = isPng ? "png" : "jpg";
    const quality = isPng ? undefined : 0.92;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `picfuse-combined.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: "Downloaded!", description: `Your combined image has been saved as ${ext.toUpperCase()}.` });
      },
      mimeType,
      quality
    );
  }, [s.settings.backgroundColor, toast]);

  const handleReset = useCallback(() => {
    history.reset({ ...INITIAL_STATE });
    canvasRef.current = null;
  }, [history]);

  const handleUploadImage1 = useCallback(
    (img: UploadedImage) => {
      pushState({
        image1: img,
        filters1: { ...DEFAULT_FILTERS },
        border1: { ...DEFAULT_BORDER },
        rotation1: 0,
      });
      canvasRef.current = null;
    },
    [pushState]
  );

  const handleUploadImage2 = useCallback(
    (img: UploadedImage) => {
      pushState({
        image2: img,
        filters2: { ...DEFAULT_FILTERS },
        border2: { ...DEFAULT_BORDER },
        rotation2: 0,
      });
      canvasRef.current = null;
    },
    [pushState]
  );

  const removeImage1 = useCallback(() => {
    pushState({
      image1: null,
      border1: { ...DEFAULT_BORDER },
      filters1: { ...DEFAULT_FILTERS },
      rotation1: 0,
    });
    canvasRef.current = null;
  }, [pushState]);

  const removeImage2 = useCallback(() => {
    pushState({
      image2: null,
      border2: { ...DEFAULT_BORDER },
      filters2: { ...DEFAULT_FILTERS },
      rotation2: 0,
    });
    canvasRef.current = null;
  }, [pushState]);

  const handleCropApply = useCallback(
    (croppedImage: UploadedImage) => {
      if (cropTarget === 1) {
        pushState({ image1: croppedImage });
      } else if (cropTarget === 2) {
        pushState({ image2: croppedImage });
      }
      canvasRef.current = null;
      setCropTarget(null);
      toast({ title: "Cropped!", description: "Image has been cropped successfully." });
    },
    [cropTarget, pushState, toast]
  );

  const handleCropCancel = useCallback(() => {
    setCropTarget(null);
  }, []);

  const imageToCrop = cropTarget === 1 ? s.image1 : cropTarget === 2 ? s.image2 : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {imageToCrop && (
        <CropModal
          image={imageToCrop}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
        />
      )}

      {/* Title bar */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-in-up">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="size-5" style={{ color: "var(--color-primary)" }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Image Combiner
            </span>
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
            Combine Your Images
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-subtle)" }}>
            Upload two images, crop, rotate, apply filters, add text &amp; borders, and download.
          </p>
        </div>
        <div className="flex items-center gap-2 animate-fade-in-up">
          <div className="flex items-center gap-1 mr-1">
            <button
              onClick={history.undo}
              disabled={!history.canUndo}
              className="flex items-center justify-center size-9 rounded-lg transition-all duration-200 group relative"
              style={{
                background: history.canUndo ? "var(--bg-surface)" : "var(--bg-elevated)",
                border: `1px solid ${history.canUndo ? "var(--border-default)" : "transparent"}`,
                opacity: history.canUndo ? 1 : 0.35,
                cursor: history.canUndo ? "pointer" : "not-allowed",
              }}
              title={`Undo (Ctrl+Z)${history.canUndo ? ` · ${history.undoCount} step${history.undoCount > 1 ? "s" : ""}` : ""}`}
            >
              <Undo2 className="size-4 transition-colors" style={{ color: history.canUndo ? "var(--text-default)" : "var(--text-muted)" }} />
              {history.canUndo && (
                <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center size-4 rounded-full text-[9px] font-bold" style={{ background: "var(--color-primary)", color: "var(--bg-base)" }}>
                  {history.undoCount}
                </span>
              )}
            </button>
            <button
              onClick={history.redo}
              disabled={!history.canRedo}
              className="flex items-center justify-center size-9 rounded-lg transition-all duration-200 group relative"
              style={{
                background: history.canRedo ? "var(--bg-surface)" : "var(--bg-elevated)",
                border: `1px solid ${history.canRedo ? "var(--border-default)" : "transparent"}`,
                opacity: history.canRedo ? 1 : 0.35,
                cursor: history.canRedo ? "pointer" : "not-allowed",
              }}
              title={`Redo (Ctrl+Shift+Z)${history.canRedo ? ` · ${history.redoCount} step${history.redoCount > 1 ? "s" : ""}` : ""}`}
            >
              <Redo2 className="size-4 transition-colors" style={{ color: history.canRedo ? "var(--text-default)" : "var(--text-muted)" }} />
              {history.canRedo && (
                <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center size-4 rounded-full text-[9px] font-bold" style={{ background: "var(--color-emphasis)", color: "#fff" }}>
                  {history.redoCount}
                </span>
              )}
            </button>
          </div>
          {bothReady && (
            <>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200"
                style={{ background: "var(--bg-surface)", color: "var(--text-subtle)", border: "1px solid var(--border-default)" }}
              >
                <RotateCcw className="size-4" />
                Reset
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200"
                style={{ background: "var(--color-primary)", color: "var(--bg-base)", boxShadow: "var(--glow-primary)" }}
              >
                <Download className="size-4" />
                Download
              </button>
            </>
          )}
        </div>
      </div>

      {/* History bar */}
      {(history.canUndo || history.canRedo) && (
        <div className="mb-6 flex items-center gap-3 rounded-lg px-4 py-2" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-1.5">
            <Undo2 className="size-3" style={{ color: "var(--text-muted)" }} />
            <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-muted)" }}>{history.undoCount} undo</span>
          </div>
          <div className="flex-1 flex items-center gap-[3px] overflow-hidden">
            {Array.from({ length: Math.min(history.undoCount + 1 + history.redoCount, 30) }).map((_, i) => {
              const isActive = i === history.undoCount;
              const isPast = i < history.undoCount;
              return (
                <div
                  key={i}
                  className="rounded-full shrink-0 transition-all duration-200"
                  style={{
                    width: isActive ? 12 : 4, height: 4,
                    background: isActive ? "var(--color-primary)" : isPast ? "rgba(6, 214, 160, 0.3)" : "rgba(255, 107, 107, 0.25)",
                  }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-muted)" }}>{history.redoCount} redo</span>
            <Redo2 className="size-3" style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      )}

      {/* Main workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload + controls panel */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="animate-fade-in-up">
            <div className="mb-2 flex items-center gap-2">
              <div className="size-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--color-primary)", color: "var(--bg-base)" }}>1</div>
              <span className="text-sm font-medium" style={{ color: "var(--text-subtle)" }}>First Image</span>
            </div>
            <ImageUploadZone
              label="Upload first image"
              image={s.image1}
              onUpload={handleUploadImage1}
              onRemove={removeImage1}
              onCrop={() => setCropTarget(1)}
              accentColor="var(--color-primary)"
            />
            {s.image1 && (
              <div className="mt-2 flex flex-col gap-2">
                <RotationPanel
                  label="Image 1 Rotation"
                  rotation={s.rotation1}
                  onChange={(rotation1) => pushState({ rotation1 })}
                />
                <FilterPanel
                  label="Image 1 Filters"
                  filters={s.filters1}
                  onChange={(filters1) => pushState({ filters1 })}
                />
                <BorderControlPanel
                  label="Image 1 Border"
                  border={s.border1}
                  onChange={(border1) => pushState({ border1 })}
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-center">
            <div className="size-8 rounded-full flex items-center justify-center" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
              <ArrowRight className="size-4" style={{ color: "var(--text-muted)" }} />
            </div>
          </div>

          <div className="animate-fade-in-up-delay">
            <div className="mb-2 flex items-center gap-2">
              <div className="size-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--color-emphasis)", color: "#fff" }}>2</div>
              <span className="text-sm font-medium" style={{ color: "var(--text-subtle)" }}>Second Image</span>
            </div>
            <ImageUploadZone
              label="Upload second image"
              image={s.image2}
              onUpload={handleUploadImage2}
              onRemove={removeImage2}
              onCrop={() => setCropTarget(2)}
              accentColor="var(--color-emphasis)"
            />
            {s.image2 && (
              <div className="mt-2 flex flex-col gap-2">
                <RotationPanel
                  label="Image 2 Rotation"
                  rotation={s.rotation2}
                  onChange={(rotation2) => pushState({ rotation2 })}
                />
                <FilterPanel
                  label="Image 2 Filters"
                  filters={s.filters2}
                  onChange={(filters2) => pushState({ filters2 })}
                />
                <BorderControlPanel
                  label="Image 2 Border"
                  border={s.border2}
                  onChange={(border2) => pushState({ border2 })}
                />
              </div>
            )}
          </div>

          {bothReady && (
            <div className="animate-fade-in-up">
              <TextOverlayPanel
                overlays={s.textOverlays}
                onChange={(textOverlays) => pushState({ textOverlays })}
                activeId={s.activeTextId}
                onSelect={(activeTextId) => pushState({ activeTextId })}
              />
            </div>
          )}
        </div>

        {/* Preview panel */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="animate-fade-in-up-delay-2 rounded-xl p-5" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}>
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>Layout</span>
                <LayoutSelector
                  value={s.settings.layout}
                  onChange={(layout) => pushState({ settings: { ...s.settings, layout } })}
                />
              </div>
              <SettingsPanel settings={s.settings} onChange={(settings) => pushState({ settings })} />
            </div>

            {bothReady && (
              <div className="mb-5">
                <BorderControlPanel
                  label="Output Border"
                  border={s.settings.outputBorder}
                  onChange={(outputBorder) => pushState({ settings: { ...s.settings, outputBorder } })}
                />
              </div>
            )}

            {bothReady ? (
              <CombinePreview
                image1={s.image1!}
                image2={s.image2!}
                settings={s.settings}
                border1={s.border1}
                border2={s.border2}
                filters1={s.filters1}
                filters2={s.filters2}
                rotation1={s.rotation1}
                rotation2={s.rotation2}
                textOverlays={s.textOverlays}
                activeTextId={s.activeTextId}
                onTextMove={handleTextMove}
                onTextSelect={(activeTextId) => pushState({ activeTextId })}
                onCanvasReady={handleCanvasReady}
              />
            ) : (
              <div
                className="flex h-72 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed"
                style={{ borderColor: "var(--border-default)", background: "var(--bg-surface)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="size-16 rounded-lg" style={{ background: "var(--color-primary)", opacity: 0.15 }} />
                  <span className="text-lg font-bold" style={{ color: "var(--text-muted)", fontFamily: "var(--font-heading)" }}>+</span>
                  <div className="size-16 rounded-lg" style={{ background: "var(--color-emphasis)", opacity: 0.15 }} />
                </div>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Upload both images to see the preview</p>
              </div>
            )}
          </div>

          <div
            className="flex items-start gap-3 rounded-xl px-4 py-3"
            style={{ background: "rgba(6, 214, 160, 0.06)", border: "1px solid rgba(6, 214, 160, 0.12)" }}
          >
            <Sparkles className="mt-0.5 size-4 shrink-0" style={{ color: "var(--color-primary)" }} />
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-subtle)" }}>
              All changes are tracked — use <strong>Ctrl+Z</strong> to undo and <strong>Ctrl+Shift+Z</strong> to redo. You can step through your entire editing history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
