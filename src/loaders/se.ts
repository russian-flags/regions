import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "SE" as const;
export const src = new URL("../flags/se.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Республика Северная Осетия — Алания", options);
}

export default createImage;
