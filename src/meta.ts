import { regions as sourceRegions } from "./regions.js";
import type { RegionCode, RegionInput, RegionMeta } from "./types.js";

/** Полный список метаданных регионов, поддерживаемых пакетом. */
export const regions = Object.freeze([...sourceRegions]) as readonly RegionMeta[];

/** Список всех коротких кодов регионов в порядке основного справочника. */
export const regionCodes = Object.freeze(regions.map((region) => region.code)) as readonly RegionCode[];

const metaByCode = new Map<RegionCode, RegionMeta>(
  regions.map((region) => [region.code, region]),
);

const aliases = new Map<string, RegionCode>();

/**
 * Приводит пользовательский ввод к канонической строке для поиска региона.
 *
 * Нормализация убирает пробелы по краям, отбрасывает префикс `RU-`,
 * заменяет пробелы и дефисы на `_` и переводит результат в верхний регистр.
 */
export function normalizeRegionCode(input: RegionInput): string {
  const normalized = String(input)
    .trim()
    .replace(/^RU-/i, "")
    .replace(/[\s\-–—]+/g, "_")
    .replace(/_+/g, "_")
    .toUpperCase();

  return /^\d+$/.test(normalized) ? String(Number(normalized)) : normalized;
}

function addAlias(alias: RegionInput, code: RegionCode): void {
  aliases.set(normalizeRegionCode(alias), code);
}

for (const region of regions) {
  addAlias(region.code, region.code);
  addAlias(region.isoCode, region.code);
  addAlias(region.nameRu, region.code);
  addAlias(region.nameEn, region.code);

  for (const numericCode of region.numericCodes) {
    addAlias(numericCode, region.code);
    addAlias(String(numericCode).padStart(2, "0"), region.code);
  }

  for (const alias of region.aliases) {
    addAlias(alias, region.code);
  }
}

/** Находит канонический короткий код региона по коду, ISO-коду, номеру, названию или алиасу. */
export function resolveRegionCode(input: RegionInput): RegionCode | undefined {
  return aliases.get(normalizeRegionCode(input));
}

/** Проверяет, является ли входное значение каноническим коротким кодом региона. */
export function isRegionCode(input: RegionInput): input is RegionCode {
  return typeof input === "string" && regionCodes.includes(input as RegionCode);
}

/** Возвращает метаданные региона по любому поддерживаемому вводу. */
export function getRegionMeta(input: RegionInput): RegionMeta | undefined {
  const code = resolveRegionCode(input);
  return code ? metaByCode.get(code) : undefined;
}
