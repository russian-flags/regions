import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "KC" as const;
export const src = new URL("../flags/kc.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Карачаево-Черкесская Республика", options);
}

export default createImage;
