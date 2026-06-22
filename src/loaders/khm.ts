import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "KHM" as const;
export const src = new URL("../flags/khm.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Ханты-Мансийский автономный округ — Югра", options);
}

export default createImage;
