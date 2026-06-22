import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "LNR" as const;
export const src = new URL("../flags/lnr.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Луганская Народная Республика", options);
}

export default createImage;
