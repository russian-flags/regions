import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "DNR" as const;
export const src = new URL("../flags/dnr.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Донецкая Народная Республика", options);
}

export default createImage;
