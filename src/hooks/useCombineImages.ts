import { useCallback, useRef, useState } from "react";
import type { UploadedImage, CombineSettings } from "@/types";
import { DEFAULT_SETTINGS } from "@/constants/config";

export function useCombineImages() {
  const [image1, setImage1] = useState<UploadedImage | null>(null);
  const [image2, setImage2] = useState<UploadedImage | null>(null);
  const [settings, setSettings] = useState<CombineSettings>(DEFAULT_SETTINGS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const reset = useCallback(() => {
    if (image1?.url) URL.revokeObjectURL(image1.url);
    if (image2?.url) URL.revokeObjectURL(image2.url);
    setImage1(null);
    setImage2(null);
    setSettings(DEFAULT_SETTINGS);
    canvasRef.current = null;
  }, [image1, image2]);

  return {
    image1,
    image2,
    settings,
    canvasRef,
    setImage1,
    setImage2,
    setSettings,
    reset,
  };
}
