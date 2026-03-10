import { useEffect, useRef, useState, useCallback } from "react";
import type { UploadedImage, CombineSettings, TextOverlay, BorderSettings, ImageFilters } from "@/types";
import { buildFilterString, DEFAULT_FILTERS } from "@/types";

interface CombinePreviewProps {
  image1: UploadedImage;
  image2: UploadedImage;
  settings: CombineSettings;
  border1: BorderSettings;
  border2: BorderSettings;
  filters1: ImageFilters;
  filters2: ImageFilters;
  rotation1: number;
  rotation2: number;
  textOverlays: TextOverlay[];
  activeTextId: string | null;
  onTextMove: (id: string, x: number, y: number) => void;
  onTextSelect: (id: string | null) => void;
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function isDefaultFilter(f: ImageFilters): boolean {
  return (
    f.grayscale === DEFAULT_FILTERS.grayscale &&
    f.sepia === DEFAULT_FILTERS.sepia &&
    f.brightness === DEFAULT_FILTERS.brightness &&
    f.contrast === DEFAULT_FILTERS.contrast &&
    f.blur === DEFAULT_FILTERS.blur &&
    f.saturate === DEFAULT_FILTERS.saturate
  );
}

/** Get the bounding box dimensions of a rectangle rotated by `deg` degrees */
function getRotatedBounds(w: number, h: number, deg: number): { w: number; h: number } {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  return {
    w: w * cos + h * sin,
    h: w * sin + h * cos,
  };
}

/**
 * Draw an image centered at (0,0) with border, radius, filters.
 * Caller is responsible for ctx.save/translate/rotate/restore.
 */
function drawBorderedImageCentered(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  border: BorderSettings,
  filters: ImageFilters
) {
  const { thickness, color, radius } = border;
  const hasFilter = !isDefaultFilter(filters);
  const x = -w / 2;
  const y = -h / 2;

  if (thickness > 0) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();

    const ix = x + thickness;
    const iy = y + thickness;
    const iw = w - thickness * 2;
    const ih = h - thickness * 2;
    const innerR = Math.max(0, radius - thickness);

    ctx.save();
    roundedRectPath(ctx, ix, iy, iw, ih, innerR);
    ctx.clip();
    if (hasFilter) ctx.filter = buildFilterString(filters);
    ctx.drawImage(img, ix, iy, iw, ih);
    ctx.restore();
  } else if (radius > 0) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    if (hasFilter) ctx.filter = buildFilterString(filters);
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  } else {
    ctx.save();
    if (hasFilter) ctx.filter = buildFilterString(filters);
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }
}

export default function CombinePreview({
  image1, image2, settings,
  border1, border2, filters1, filters2,
  rotation1, rotation2,
  textOverlays, activeTextId,
  onTextMove, onTextSelect, onCanvasReady,
}: CombinePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });
  const [canvasNatural, setCanvasNatural] = useState({ w: 0, h: 0 });
  const dragRef = useRef<{ id: string; startMouseX: number; startMouseY: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img1 = new Image();
    const img2 = new Image();
    let loaded = 0;

    const draw = () => {
      loaded++;
      if (loaded < 2) return;

      const { layout, gap, backgroundColor, outputBorder } = settings;
      const ob = outputBorder;
      const obPad = ob.thickness;

      // Effective (rotated bounding-box) dimensions
      const eff1 = getRotatedBounds(img1.naturalWidth, img1.naturalHeight, rotation1);
      const eff2 = getRotatedBounds(img2.naturalWidth, img2.naturalHeight, rotation2);

      let innerW: number;
      let innerH: number;
      // Allocated regions (in effective/bounding-box space)
      let cx1: number, cy1: number, allocW1: number, allocH1: number;
      let cx2: number, cy2: number, allocW2: number, allocH2: number;

      if (layout === "horizontal") {
        const maxH = Math.max(eff1.h, eff2.h);
        const scale1 = maxH / eff1.h;
        const scale2 = maxH / eff2.h;
        allocW1 = Math.round(eff1.w * scale1);
        allocW2 = Math.round(eff2.w * scale2);
        allocH1 = maxH;
        allocH2 = maxH;
        innerW = allocW1 + allocW2 + gap;
        innerH = maxH;
        cx1 = obPad + allocW1 / 2;
        cy1 = obPad + allocH1 / 2;
        cx2 = obPad + allocW1 + gap + allocW2 / 2;
        cy2 = obPad + allocH2 / 2;
      } else {
        const maxW = Math.max(eff1.w, eff2.w);
        const scale1 = maxW / eff1.w;
        const scale2 = maxW / eff2.w;
        allocH1 = Math.round(eff1.h * scale1);
        allocH2 = Math.round(eff2.h * scale2);
        allocW1 = maxW;
        allocW2 = maxW;
        innerW = maxW;
        innerH = allocH1 + allocH2 + gap;
        cx1 = obPad + allocW1 / 2;
        cy1 = obPad + allocH1 / 2;
        cx2 = obPad + allocW2 / 2;
        cy2 = obPad + allocH1 + gap + allocH2 / 2;
      }

      const canvasW = innerW + obPad * 2;
      const canvasH = innerH + obPad * 2;

      canvas.width = canvasW;
      canvas.height = canvasH;
      setCanvasNatural({ w: canvasW, h: canvasH });
      setDimensions({ w: canvasW, h: canvasH });

      ctx.filter = "none";
      if (backgroundColor === "transparent") {
        ctx.clearRect(0, 0, canvasW, canvasH);
      } else {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvasW, canvasH);
      }

      // Output border
      if (ob.thickness > 0) {
        ctx.save();
        ctx.filter = "none";
        roundedRectPath(ctx, 0, 0, canvasW, canvasH, ob.radius);
        ctx.fillStyle = ob.color;
        ctx.fill();
        const innerR = Math.max(0, ob.radius - ob.thickness);
        roundedRectPath(ctx, ob.thickness, ob.thickness, innerW, innerH, innerR);
        if (backgroundColor === "transparent") {
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = backgroundColor;
          ctx.fill();
        }
        ctx.restore();
      }

      // Clip if output has radius but no thickness
      if (ob.radius > 0 && ob.thickness === 0) {
        ctx.save();
        roundedRectPath(ctx, 0, 0, canvasW, canvasH, ob.radius);
        ctx.clip();
      }

      // Compute draw sizes for each image (original proportions scaled to allocated space)
      const scale1 = allocW1 / eff1.w; // same as allocH1/eff1.h
      const drawW1 = img1.naturalWidth * scale1;
      const drawH1 = img1.naturalHeight * scale1;

      const scale2Final = allocW2 / eff2.w;
      const drawW2 = img2.naturalWidth * scale2Final;
      const drawH2 = img2.naturalHeight * scale2Final;

      // Draw image 1
      ctx.save();
      ctx.translate(cx1, cy1);
      ctx.rotate((rotation1 * Math.PI) / 180);
      drawBorderedImageCentered(ctx, img1, drawW1, drawH1, border1, filters1);
      ctx.restore();

      // Draw image 2
      ctx.save();
      ctx.translate(cx2, cy2);
      ctx.rotate((rotation2 * Math.PI) / 180);
      drawBorderedImageCentered(ctx, img2, drawW2, drawH2, border2, filters2);
      ctx.restore();

      if (ob.radius > 0 && ob.thickness === 0) {
        ctx.restore();
      }

      // Text overlays
      ctx.filter = "none";
      for (const overlay of textOverlays) {
        if (!overlay.text) continue;
        ctx.save();
        ctx.filter = "none";
        ctx.globalAlpha = overlay.opacity;
        ctx.font = `${overlay.fontWeight} ${overlay.fontSize}px ${overlay.fontFamily}`;
        ctx.fillStyle = overlay.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        const tx = overlay.x * canvasW;
        const ty = overlay.y * canvasH;
        ctx.fillText(overlay.text, tx, ty);
        ctx.restore();
      }

      onCanvasReady(canvas);
    };

    img1.onload = draw;
    img2.onload = draw;
    img1.src = image1.url;
    img2.src = image2.url;
  }, [image1, image2, settings, border1, border2, filters1, filters2, rotation1, rotation2, textOverlays, onCanvasReady]);

  const getCanvasPos = useCallback(
    (e: MouseEvent | React.MouseEvent): { nx: number; ny: number } => {
      const canvas = canvasRef.current;
      if (!canvas) return { nx: 0, ny: 0 };
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      return { nx: Math.max(0, Math.min(1, nx)), ny: Math.max(0, Math.min(1, ny)) };
    },
    []
  );

  const hitTest = useCallback(
    (nx: number, ny: number): string | null => {
      if (canvasNatural.w === 0) return null;
      const canvas = canvasRef.current;
      if (!canvas) return null;
      for (let i = textOverlays.length - 1; i >= 0; i--) {
        const overlay = textOverlays[i];
        if (!overlay.text) continue;
        const charWidth = overlay.fontSize * 0.6;
        const textWidth = overlay.text.length * charWidth;
        const textHeight = overlay.fontSize;
        const halfW = (textWidth / 2) / canvasNatural.w;
        const halfH = (textHeight / 2) / canvasNatural.h;
        if (
          nx >= overlay.x - halfW && nx <= overlay.x + halfW &&
          ny >= overlay.y - halfH && ny <= overlay.y + halfH
        ) {
          return overlay.id;
        }
      }
      return null;
    },
    [textOverlays, canvasNatural]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const { nx, ny } = getCanvasPos(e);
      const hitId = hitTest(nx, ny);
      if (hitId) {
        e.preventDefault();
        const overlay = textOverlays.find((o) => o.id === hitId);
        if (overlay) {
          onTextSelect(hitId);
          dragRef.current = { id: hitId, startMouseX: nx, startMouseY: ny, startX: overlay.x, startY: overlay.y };
        }
      } else {
        onTextSelect(null);
      }
    },
    [getCanvasPos, hitTest, textOverlays, onTextSelect]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const { nx, ny } = getCanvasPos(e);
      const newX = Math.max(0, Math.min(1, drag.startX + (nx - drag.startMouseX)));
      const newY = Math.max(0, Math.min(1, drag.startY + (ny - drag.startMouseY)));
      onTextMove(drag.id, newX, newY);
    };
    const handleMouseUp = () => { dragRef.current = null; };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [getCanvasPos, onTextMove]);

  const [hovering, setHovering] = useState(false);
  const handleCanvasHover = useCallback(
    (e: React.MouseEvent) => {
      if (dragRef.current) return;
      const { nx, ny } = getCanvasPos(e);
      setHovering(hitTest(nx, ny) !== null);
    },
    [getCanvasPos, hitTest]
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={wrapperRef}
        className="overflow-auto rounded-xl border relative"
        style={{ borderColor: "var(--border-default)", background: "var(--bg-surface)", maxHeight: "480px" }}
      >
        <canvas
          ref={canvasRef}
          className="mx-auto block"
          style={{ maxWidth: "100%", height: "auto", cursor: hovering || dragRef.current ? "grab" : "default" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleCanvasHover}
        />
        {activeTextId && canvasNatural.w > 0 && (() => {
          const active = textOverlays.find((o) => o.id === activeTextId);
          if (!active || !canvasRef.current) return null;
          const canvas = canvasRef.current;
          const rect = canvas.getBoundingClientRect();
          const wrapperEl = wrapperRef.current;
          if (!wrapperEl) return null;
          const wrapperRect = wrapperEl.getBoundingClientRect();
          const canvasLeft = rect.left - wrapperRect.left;
          const canvasTop = rect.top - wrapperRect.top;
          const px = canvasLeft + active.x * rect.width;
          const py = canvasTop + active.y * rect.height;
          return (
            <div
              className="absolute pointer-events-none"
              style={{
                left: px, top: py,
                transform: "translate(-50%, -50%)",
                border: "1px dashed var(--color-primary)",
                borderRadius: 4, padding: "4px 12px",
                minWidth: 40, minHeight: 20,
              }}
            />
          );
        })()}
      </div>
      {dimensions.w > 0 && (
        <p className="text-center text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
          Output: {dimensions.w} × {dimensions.h}px
          {textOverlays.length > 0 && ` · ${textOverlays.length} text layer${textOverlays.length > 1 ? "s" : ""}`}
        </p>
      )}
    </div>
  );
}
