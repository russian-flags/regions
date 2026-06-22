import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "YAN" as const;
export const src = new URL("../flags/yan.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Ямало-Ненецкий автономный округ", options);
}

export default createImage;
