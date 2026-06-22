import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "SA" as const;
export const src = new URL("../flags/sa.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Республика Саха (Якутия)", options);
}

export default createImage;
