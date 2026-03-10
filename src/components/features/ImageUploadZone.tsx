import { useCallback, useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, Crop } from "lucide-react";
import type { UploadedImage } from "@/types";

interface ImageUploadZoneProps {
  label: string;
  image: UploadedImage | null;
  onUpload: (img: UploadedImage) => void;
  onRemove: () => void;
  onCrop: () => void;
  accentColor?: string;
}

export default function ImageUploadZone({
  label,
  image,
  onUpload,
  onRemove,
  onCrop,
  accentColor = "var(--color-primary)",
}: ImageUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        onUpload({
          id: crypto.randomUUID(),
          file,
          url,
          name: file.name,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.src = url;
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      e.target.value = "";
    },
    [processFile]
  );

  if (image) {
    return (
      <div className="relative group overflow-hidden rounded-xl" style={{ border: `2px solid ${accentColor}20` }}>
        <img
          src={image.url}
          alt={image.name}
          className="w-full h-56 sm:h-64 object-contain"
          style={{ background: "var(--bg-surface)" }}
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2" style={{ background: "var(--bg-overlay)" }}>
          <span className="truncate text-xs font-medium" style={{ color: "var(--text-subtle)" }}>
            {image.name}
          </span>
          <span className="text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
            {image.width}×{image.height}
          </span>
        </div>
        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={onCrop}
            className="flex size-8 items-center justify-center rounded-full transition-colors"
            style={{ background: "var(--color-primary)", color: "var(--bg-base)" }}
            aria-label="Crop image"
          >
            <Crop className="size-4" />
          </button>
          <button
            onClick={onRemove}
            className="flex size-8 items-center justify-center rounded-full transition-colors"
            style={{ background: "var(--semantic-error)", color: "#fff" }}
            aria-label="Remove image"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className="flex h-56 sm:h-64 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition-all duration-200"
      style={{
        borderColor: isDragging ? accentColor : "var(--border-default)",
        background: isDragging ? `${accentColor}08` : "var(--bg-surface)",
        boxShadow: isDragging ? `0 0 24px ${accentColor}20` : "none",
      }}
    >
      <div
        className="flex size-12 items-center justify-center rounded-xl transition-transform duration-200"
        style={{
          background: `${accentColor}12`,
          transform: isDragging ? "scale(1.1)" : "scale(1)",
        }}
      >
        {isDragging ? (
          <ImageIcon className="size-6" style={{ color: accentColor }} />
        ) : (
          <Upload className="size-6" style={{ color: accentColor }} />
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)", color: "var(--text-default)" }}>
          {label}
        </p>
        <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
          Drag & drop or click to browse
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
