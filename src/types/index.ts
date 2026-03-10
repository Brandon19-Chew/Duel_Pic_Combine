export type LayoutMode = "horizontal" | "vertical";

export interface UploadedImage {
  id: string;
  file: File;
  url: string;
  name: string;
  width: number;
  height: number;
}

export interface BorderSettings {
  thickness: number;
  color: string;
  radius: number;
}

export const DEFAULT_BORDER: BorderSettings = {
  thickness: 0,
  color: "#FFFFFF",
  radius: 0,
};

export const BORDER_COLORS = [
  "#FFFFFF", "#000000", "#06D6A0", "#FF6B6B",
  "#FFD166", "#118AB2", "#E8ECF4", "#1E2A40",
];

export interface CombineSettings {
  layout: LayoutMode;
  gap: number;
  backgroundColor: string;
  outputBorder: BorderSettings;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type AspectRatioOption = "free" | "1:1" | "4:3" | "3:2" | "16:9";

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  fontWeight: number;
  opacity: number;
}

export const TEXT_COLORS = [
  "#FFFFFF", "#E8ECF4", "#06D6A0", "#FF6B6B",
  "#FFD166", "#118AB2", "#000000", "#9BA4B8",
];

export const TEXT_FONTS = [
  { label: "DM Sans", value: "'DM Sans', sans-serif" },
  { label: "Source Sans", value: "'Source Sans 3', sans-serif" },
  { label: "Serif", value: "Georgia, serif" },
  { label: "Mono", value: "'Courier New', monospace" },
];

export interface ImageFilters {
  grayscale: number;
  sepia: number;
  brightness: number;
  contrast: number;
  blur: number;
  saturate: number;
}

export const DEFAULT_FILTERS: ImageFilters = {
  grayscale: 0,
  sepia: 0,
  brightness: 100,
  contrast: 100,
  blur: 0,
  saturate: 100,
};

export interface FilterPreset {
  label: string;
  filters: ImageFilters;
}

export const FILTER_PRESETS: FilterPreset[] = [
  { label: "None", filters: { grayscale: 0, sepia: 0, brightness: 100, contrast: 100, blur: 0, saturate: 100 } },
  { label: "B&W", filters: { grayscale: 100, sepia: 0, brightness: 100, contrast: 110, blur: 0, saturate: 0 } },
  { label: "Vintage", filters: { grayscale: 0, sepia: 60, brightness: 105, contrast: 90, blur: 0, saturate: 80 } },
  { label: "Dramatic", filters: { grayscale: 0, sepia: 0, brightness: 90, contrast: 140, blur: 0, saturate: 120 } },
  { label: "Faded", filters: { grayscale: 15, sepia: 10, brightness: 115, contrast: 85, blur: 0, saturate: 70 } },
  { label: "Warm", filters: { grayscale: 0, sepia: 30, brightness: 105, contrast: 105, blur: 0, saturate: 110 } },
  { label: "Cool", filters: { grayscale: 10, sepia: 0, brightness: 105, contrast: 100, blur: 0, saturate: 90 } },
  { label: "Vivid", filters: { grayscale: 0, sepia: 0, brightness: 105, contrast: 115, blur: 0, saturate: 150 } },
];

export function buildFilterString(f: ImageFilters): string {
  return `grayscale(${f.grayscale}%) sepia(${f.sepia}%) brightness(${f.brightness}%) contrast(${f.contrast}%) blur(${f.blur}px) saturate(${f.saturate}%)`;
}

export const ASPECT_RATIOS: { label: string; value: AspectRatioOption; ratio: number | null }[] = [
  { label: "Free", value: "free", ratio: null },
  { label: "1:1", value: "1:1", ratio: 1 },
  { label: "4:3", value: "4:3", ratio: 4 / 3 },
  { label: "3:2", value: "3:2", ratio: 3 / 2 },
  { label: "16:9", value: "16:9", ratio: 16 / 9 },
];

/** Editable state tracked by undo/redo history */
export interface EditableState {
  image1: UploadedImage | null;
  image2: UploadedImage | null;
  filters1: ImageFilters;
  filters2: ImageFilters;
  border1: BorderSettings;
  border2: BorderSettings;
  rotation1: number;
  rotation2: number;
  textOverlays: TextOverlay[];
  activeTextId: string | null;
  settings: CombineSettings;
}
