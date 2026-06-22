import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "KDA" as const;
export const src = new URL("../flags/kda.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Краснодарский край", options);
}

export default createImage;
