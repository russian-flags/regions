import type { FlagImageOptions, FlagModule, RegionInput } from "./types.js";
import { flagLoaders } from "./flagLoaders.js";
import { resolveRegionCode } from "./meta.js";

/** Возвращает lazy-loader модуля флага для переданного региона. */
export function getFlagModuleLoader(input: RegionInput): (() => Promise<FlagModule>) | undefined {
  const code = resolveRegionCode(input);
  return code ? flagLoaders[code] : undefined;
}

/** Алиас для `getFlagModuleLoader` с более явным названием для регионов. */
export const getRegionFlagModuleLoader = getFlagModuleLoader;

/** Лениво импортирует модуль флага региона. */
export async function loadFlagModule(input: RegionInput): Promise<FlagModule> {
  const loader = getFlagModuleLoader(input);
  if (!loader) {
    throw new Error(`Unknown Russian region flag: ${String(input)}`);
  }
  return loader();
}

/** Алиас для `loadFlagModule` с более явным названием для регионов. */
export const loadRegionFlagModule = loadFlagModule;

/** Лениво загружает флаг региона и возвращает готовый `HTMLImageElement`. */
export async function loadFlagImage(input: RegionInput, options?: FlagImageOptions): Promise<HTMLImageElement> {
  const module = await loadFlagModule(input);
  return module.createImage(options);
}

/** Алиас для `loadFlagImage` с более явным названием для регионов. */
export const loadRegionFlagImage = loadFlagImage;

/** Алиас для `loadFlagImage`. */
export const loadFlag = loadFlagImage;

/** Запускает загрузку модуля флага без ожидания результата. */
export function preloadFlag(input: RegionInput): void {
  void getFlagModuleLoader(input)?.();
}

/** Алиас для `preloadFlag` с более явным названием для регионов. */
export const preloadRegionFlag = preloadFlag;
