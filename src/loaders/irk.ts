import type { FlagImageOptions } from "../types.js";
import { createFlagImage } from "../image.js";

export const regionCode = "IRK" as const;
export const src = new URL("../flags/irk.svg", import.meta.url).href;

export function createImage(options?: FlagImageOptions): HTMLImageElement {
  return createFlagImage(src, "Флаг Иркутская область", options);
}

export default createImage;
