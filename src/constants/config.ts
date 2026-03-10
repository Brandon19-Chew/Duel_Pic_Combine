import type { CombineSettings } from "@/types";

export const DEFAULT_SETTINGS: CombineSettings = {
  layout: "horizontal",
  gap: 0,
  backgroundColor: "#0B0F19",
  outputBorder: { thickness: 0, color: "#FFFFFF", radius: 0 },
};

export const BACKGROUND_COLORS = [
  { label: "Dark", value: "#0B0F19" },
  { label: "White", value: "#FFFFFF" },
  { label: "Black", value: "#000000" },
  { label: "Transparent", value: "transparent" },
];

export const GAP_OPTIONS = [
  { label: "None", value: 0 },
  { label: "Small", value: 8 },
  { label: "Medium", value: 16 },
  { label: "Large", value: 32 },
];

export const FEATURES = [
  {
    icon: "Upload",
    title: "Drag & Drop Upload",
    description: "Simply drag your two images onto the canvas or click to browse files.",
  },
  {
    icon: "Layout",
    title: "Flexible Layouts",
    description: "Combine side by side or stacked vertically with optional spacing.",
  },
  {
    icon: "Download",
    title: "Instant Download",
    description: "Get your merged image in PNG format instantly. No watermarks, no signup.",
  },
  {
    icon: "Zap",
    title: "Lightning Fast",
    description: "Everything runs in your browser. Your images never leave your device.",
  },
];

export const EXAMPLES = [
  {
    id: 1,
    before1: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    before2: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=300&fit=crop",
    after: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=300&fit=crop",
    label: "Mountain + Forest",
  },
  {
    id: 2,
    before1: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=300&fit=crop",
    before2: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    after: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=300&fit=crop",
    label: "Portrait Collage",
  },
  {
    id: 3,
    before1: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop",
    before2: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
    after: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=300&fit=crop",
    label: "Ocean Views",
  },
];
