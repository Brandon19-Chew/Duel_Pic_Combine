import { useState, useRef, useCallback, useEffect } from "react";
import { X, Check, Lock, Unlock, RotateCcw } from "lucide-react";
import type { UploadedImage, CropRect, AspectRatioOption } from "@/types";
import { ASPECT_RATIOS } from "@/types";

interface CropModalProps {
  image: UploadedImage;
  onApply: (croppedImage: UploadedImage) => void;
  onCancel: () => void;
}

interface DragState {
  type: "create" | "move" | "resize";
  startX: number;
  startY: number;
  startCrop: CropRect;
  handle?: string;
}

const HANDLE_SIZE = 10;

export default function CropModal({ image, onApply, onCancel }: CropModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [displaySize, setDisplaySize] = useState({ w: 0, h: 0, offsetX: 0, offsetY: 0 });
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>("free");
  const dragRef = useRef<DragState | null>(null);

  const getRatio = useCallback(() => {
    return ASPECT_RATIOS.find((a) => a.value === aspectRatio)?.ratio ?? null;
  }, [aspectRatio]);

  // Calculate display dimensions
  useEffect(() => {
    if (!imgLoaded || !containerRef.current) return;
    const container = containerRef.current;
    const maxW = container.clientWidth - 32;
    const maxH = container.clientHeight - 32;
    const scale = Math.min(maxW / image.width, maxH / image.height, 1);
    const w = Math.round(image.width * scale);
    const h = Math.round(image.height * scale);
    const offsetX = Math.round((container.clientWidth - w) / 2);
    const offsetY = Math.round((container.clientHeight - h) / 2);
    setDisplaySize({ w, h, offsetX, offsetY });
    // Initialize crop to full image
    setCrop({ x: 0, y: 0, width: w, height: h });
  }, [imgLoaded, image.width, image.height]);

  const clampCrop = useCallback(
    (rect: CropRect): CropRect => {
      const { w, h } = displaySize;
      let { x, y, width, height } = rect;
      width = Math.max(20, Math.min(width, w));
      height = Math.max(20, Math.min(height, h));
      x = Math.max(0, Math.min(x, w - width));
      y = Math.max(0, Math.min(y, h - height));
      return { x, y, width, height };
    },
    [displaySize]
  );

  const enforceAspect = useCallback(
    (rect: CropRect, ratio: number | null, anchor: "tl" | "br" | "center" = "tl"): CropRect => {
      if (!ratio) return rect;
      let { x, y, width, height } = rect;
      const { w, h } = displaySize;

      // Adjust height based on width
      const newHeight = Math.round(width / ratio);
      if (newHeight <= h) {
        height = newHeight;
      } else {
        height = h;
        width = Math.round(height * ratio);
      }

      if (anchor === "br") {
        x = Math.max(0, x + rect.width - width);
        y = Math.max(0, y + rect.height - height);
      } else if (anchor === "center") {
        x = Math.max(0, Math.round(rect.x + (rect.width - width) / 2));
        y = Math.max(0, Math.round(rect.y + (rect.height - height) / 2));
      }

      return clampCrop({ x, y, width, height });
    },
    [displaySize, clampCrop]
  );

  // When aspect ratio changes, re-enforce on current crop
  useEffect(() => {
    if (!crop) return;
    const ratio = ASPECT_RATIOS.find((a) => a.value === aspectRatio)?.ratio ?? null;
    if (ratio) {
      setCrop((prev) => (prev ? enforceAspect(prev, ratio, "center") : prev));
    }
  }, [aspectRatio]);

  const getMousePos = useCallback(
    (e: MouseEvent | React.MouseEvent): { mx: number; my: number } => {
      const { offsetX, offsetY } = displaySize;
      const container = containerRef.current;
      if (!container) return { mx: 0, my: 0 };
      const rect = container.getBoundingClientRect();
      return {
        mx: e.clientX - rect.left - offsetX,
        my: e.clientY - rect.top - offsetY,
      };
    },
    [displaySize]
  );

  const getHandle = useCallback(
    (mx: number, my: number): string | null => {
      if (!crop) return null;
      const { x, y, width, height } = crop;
      const hs = HANDLE_SIZE;
      const onLeft = Math.abs(mx - x) < hs;
      const onRight = Math.abs(mx - (x + width)) < hs;
      const onTop = Math.abs(my - y) < hs;
      const onBottom = Math.abs(my - (y + height)) < hs;

      if (onTop && onLeft) return "nw";
      if (onTop && onRight) return "ne";
      if (onBottom && onLeft) return "sw";
      if (onBottom && onRight) return "se";
      if (onTop) return "n";
      if (onBottom) return "s";
      if (onLeft) return "w";
      if (onRight) return "e";
      if (mx > x && mx < x + width && my > y && my < y + height) return "move";
      return null;
    },
    [crop]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const { mx, my } = getMousePos(e);
      const handle = getHandle(mx, my);

      if (handle === "move" && crop) {
        dragRef.current = { type: "move", startX: mx, startY: my, startCrop: { ...crop } };
      } else if (handle && crop) {
        dragRef.current = { type: "resize", startX: mx, startY: my, startCrop: { ...crop }, handle };
      } else {
        // Create new crop
        const ratio = getRatio();
        const newCrop: CropRect = { x: mx, y: my, width: 0, height: 0 };
        setCrop(newCrop);
        dragRef.current = { type: "create", startX: mx, startY: my, startCrop: newCrop };
      }
    },
    [getMousePos, getHandle, crop, getRatio]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const { mx, my } = getMousePos(e);
      const ratio = getRatio();

      if (drag.type === "move") {
        const dx = mx - drag.startX;
        const dy = my - drag.startY;
        setCrop(
          clampCrop({
            ...drag.startCrop,
            x: drag.startCrop.x + dx,
            y: drag.startCrop.y + dy,
          })
        );
      } else if (drag.type === "create") {
        let width = mx - drag.startX;
        let height = my - drag.startY;
        let x = drag.startX;
        let y = drag.startY;

        if (width < 0) {
          x = drag.startX + width;
          width = -width;
        }
        if (height < 0) {
          y = drag.startY + height;
          height = -height;
        }

        let newCrop = clampCrop({ x, y, width: Math.max(20, width), height: Math.max(20, height) });
        if (ratio) {
          newCrop = enforceAspect(newCrop, ratio, "tl");
        }
        setCrop(newCrop);
      } else if (drag.type === "resize" && drag.handle) {
        const sc = drag.startCrop;
        let newCrop = { ...sc };

        switch (drag.handle) {
          case "se":
            newCrop.width = Math.max(20, mx - sc.x);
            newCrop.height = Math.max(20, my - sc.y);
            break;
          case "sw":
            newCrop.width = Math.max(20, sc.x + sc.width - mx);
            newCrop.height = Math.max(20, my - sc.y);
            newCrop.x = Math.min(mx, sc.x + sc.width - 20);
            break;
          case "ne":
            newCrop.width = Math.max(20, mx - sc.x);
            newCrop.height = Math.max(20, sc.y + sc.height - my);
            newCrop.y = Math.min(my, sc.y + sc.height - 20);
            break;
          case "nw":
            newCrop.width = Math.max(20, sc.x + sc.width - mx);
            newCrop.height = Math.max(20, sc.y + sc.height - my);
            newCrop.x = Math.min(mx, sc.x + sc.width - 20);
            newCrop.y = Math.min(my, sc.y + sc.height - 20);
            break;
          case "n":
            newCrop.height = Math.max(20, sc.y + sc.height - my);
            newCrop.y = Math.min(my, sc.y + sc.height - 20);
            break;
          case "s":
            newCrop.height = Math.max(20, my - sc.y);
            break;
          case "w":
            newCrop.width = Math.max(20, sc.x + sc.width - mx);
            newCrop.x = Math.min(mx, sc.x + sc.width - 20);
            break;
          case "e":
            newCrop.width = Math.max(20, mx - sc.x);
            break;
        }

        newCrop = clampCrop(newCrop);
        if (ratio) {
          const anchor = drag.handle.includes("n") ? "br" : "tl";
          newCrop = enforceAspect(newCrop, ratio, anchor === "br" ? "br" : "tl");
        }
        setCrop(newCrop);
      }
    };

    const handleMouseUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [getMousePos, getRatio, clampCrop, enforceAspect]);

  const handleReset = useCallback(() => {
    setCrop({ x: 0, y: 0, width: displaySize.w, height: displaySize.h });
  }, [displaySize]);

  const handleApply = useCallback(() => {
    if (!crop || displaySize.w === 0) return;

    const scaleX = image.width / displaySize.w;
    const scaleY = image.height / displaySize.h;
    const srcX = Math.round(crop.x * scaleX);
    const srcY = Math.round(crop.y * scaleY);
    const srcW = Math.round(crop.width * scaleX);
    const srcH = Math.round(crop.height * scaleY);

    const canvas = document.createElement("canvas");
    canvas.width = srcW;
    canvas.height = srcH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          onApply({
            id: image.id,
            file: new File([blob], image.name, { type: "image/png" }),
            url,
            name: image.name,
            width: srcW,
            height: srcH,
          });
        },
        "image/png"
      );
    };
    img.src = image.url;
  }, [crop, displaySize, image, onApply]);

  const getCursorForHandle = useCallback((handle: string | null): string => {
    switch (handle) {
      case "nw":
      case "se":
        return "nwse-resize";
      case "ne":
      case "sw":
        return "nesw-resize";
      case "n":
      case "s":
        return "ns-resize";
      case "e":
      case "w":
        return "ew-resize";
      case "move":
        return "move";
      default:
        return "crosshair";
    }
  }, []);

  const [hoverHandle, setHoverHandle] = useState<string | null>(null);

  const handleHover = useCallback(
    (e: React.MouseEvent) => {
      if (dragRef.current) return;
      const { mx, my } = getMousePos(e);
      setHoverHandle(getHandle(mx, my));
    },
    [getMousePos, getHandle]
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.85)" }}
    >
      <div
        className="flex w-full max-w-3xl flex-col rounded-2xl"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)", maxHeight: "90vh" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: "var(--border-default)" }}
        >
          <h2 className="text-base font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            Crop Image
          </h2>
          <button
            onClick={onCancel}
            className="flex size-8 items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Aspect ratio selector */}
        <div className="flex items-center gap-3 border-b px-5 py-3" style={{ borderColor: "var(--border-default)" }}>
          <div className="flex items-center gap-1.5">
            {aspectRatio === "free" ? (
              <Unlock className="size-3.5" style={{ color: "var(--text-muted)" }} />
            ) : (
              <Lock className="size-3.5" style={{ color: "var(--color-primary)" }} />
            )}
            <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Ratio
            </span>
          </div>
          <div className="flex gap-1.5">
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar.value}
                onClick={() => setAspectRatio(ar.value)}
                className="rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150"
                style={{
                  background: aspectRatio === ar.value ? "rgba(6, 214, 160, 0.12)" : "var(--bg-surface)",
                  color: aspectRatio === ar.value ? "var(--color-primary)" : "var(--text-subtle)",
                  border: `1px solid ${aspectRatio === ar.value ? "var(--color-primary)" : "var(--border-default)"}`,
                }}
              >
                {ar.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleReset}
            className="ml-auto flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
            style={{ color: "var(--text-muted)", background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </div>

        {/* Crop area */}
        <div
          ref={containerRef}
          className="relative flex-1 overflow-hidden"
          style={{ minHeight: 360, cursor: getCursorForHandle(hoverHandle) }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleHover}
        >
          {/* Image */}
          <img
            ref={imgRef}
            src={image.url}
            alt={image.name}
            onLoad={() => setImgLoaded(true)}
            className="absolute select-none"
            style={{
              left: displaySize.offsetX,
              top: displaySize.offsetY,
              width: displaySize.w,
              height: displaySize.h,
              pointerEvents: "none",
            }}
            draggable={false}
          />

          {/* Overlay dimming outside crop */}
          {crop && displaySize.w > 0 && (
            <svg
              className="absolute pointer-events-none"
              style={{
                left: displaySize.offsetX,
                top: displaySize.offsetY,
                width: displaySize.w,
                height: displaySize.h,
              }}
            >
              <defs>
                <mask id="crop-mask">
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  <rect x={crop.x} y={crop.y} width={crop.width} height={crop.height} fill="black" />
                </mask>
              </defs>
              <rect x="0" y="0" width="100%" height="100%" fill="rgba(0,0,0,0.55)" mask="url(#crop-mask)" />
              {/* Crop border */}
              <rect
                x={crop.x}
                y={crop.y}
                width={crop.width}
                height={crop.height}
                fill="none"
                stroke="#06D6A0"
                strokeWidth="2"
              />
              {/* Grid lines (rule of thirds) */}
              <line
                x1={crop.x + crop.width / 3}
                y1={crop.y}
                x2={crop.x + crop.width / 3}
                y2={crop.y + crop.height}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
              />
              <line
                x1={crop.x + (crop.width * 2) / 3}
                y1={crop.y}
                x2={crop.x + (crop.width * 2) / 3}
                y2={crop.y + crop.height}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
              />
              <line
                x1={crop.x}
                y1={crop.y + crop.height / 3}
                x2={crop.x + crop.width}
                y2={crop.y + crop.height / 3}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
              />
              <line
                x1={crop.x}
                y1={crop.y + (crop.height * 2) / 3}
                x2={crop.x + crop.width}
                y2={crop.y + (crop.height * 2) / 3}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
              />
              {/* Corner handles */}
              {["nw", "ne", "sw", "se"].map((corner) => {
                const cx =
                  corner.includes("w") ? crop.x : crop.x + crop.width;
                const cy =
                  corner.includes("n") ? crop.y : crop.y + crop.height;
                return (
                  <rect
                    key={corner}
                    x={cx - 5}
                    y={cy - 5}
                    width={10}
                    height={10}
                    fill="#06D6A0"
                    rx="2"
                  />
                );
              })}
              {/* Edge midpoint handles */}
              {[
                { key: "n", cx: crop.x + crop.width / 2, cy: crop.y },
                { key: "s", cx: crop.x + crop.width / 2, cy: crop.y + crop.height },
                { key: "w", cx: crop.x, cy: crop.y + crop.height / 2 },
                { key: "e", cx: crop.x + crop.width, cy: crop.y + crop.height / 2 },
              ].map((h) => (
                <rect
                  key={h.key}
                  x={h.cx - 4}
                  y={h.cy - 4}
                  width={8}
                  height={8}
                  fill="#06D6A0"
                  rx="1"
                  opacity={0.7}
                />
              ))}
            </svg>
          )}

          {/* Dimensions badge */}
          {crop && displaySize.w > 0 && (
            <div
              className="absolute rounded px-2 py-0.5 text-[10px] font-medium tabular-nums"
              style={{
                left: displaySize.offsetX + crop.x + crop.width / 2,
                top: displaySize.offsetY + crop.y + crop.height + 8,
                transform: "translateX(-50%)",
                background: "rgba(6, 214, 160, 0.9)",
                color: "var(--bg-base)",
              }}
            >
              {Math.round(crop.width * (image.width / displaySize.w))} ×{" "}
              {Math.round(crop.height * (image.height / displaySize.h))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-2 border-t px-5 py-3.5"
          style={{ borderColor: "var(--border-default)" }}
        >
          <button
            onClick={onCancel}
            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200"
            style={{ background: "var(--bg-surface)", color: "var(--text-subtle)", border: "1px solid var(--border-default)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200"
            style={{ background: "var(--color-primary)", color: "var(--bg-base)", boxShadow: "var(--glow-primary)" }}
          >
            <Check className="size-4" />
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}
