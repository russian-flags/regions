import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "IN" as const;
export const src = new URL("../flags/in.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Республика Ингушетия", options);
}

export default createImage;
