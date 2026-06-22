import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const assetsDir = join(root, "assets");
const srcDir = join(root, "src");
const regionsSource = join(srcDir, "regions.ts");
const sourceAssetFileName = "index.svg";

function q(value) {
  return JSON.stringify(value);
}

function assetSlug(region) {
  return region.code.toLowerCase();
}

async function writeSource(path, lines) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${lines.join("\n")}\n`, "utf8");
}

function unwrapExpression(expression) {
  let current = expression;
  while (
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isParenthesizedExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function propertyNameText(name) {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }
  return undefined;
}

function stringValue(expression, sourceFile) {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return expression.text;
  }
  throw new Error(`Expected string literal in ${regionsSource}: ${expression.getText(sourceFile)}`);
}

function numberArrayValue(expression, sourceFile) {
  const arrayNode = unwrapExpression(expression);
  if (!ts.isArrayLiteralExpression(arrayNode)) {
    throw new Error(`Expected number array in ${regionsSource}: ${expression.getText(sourceFile)}`);
  }

  return arrayNode.elements.map((element) => {
    const valueNode = unwrapExpression(element);
    if (ts.isNumericLiteral(valueNode)) {
      return Number(valueNode.text);
    }
    throw new Error(`Expected numeric literal in ${regionsSource}: ${element.getText(sourceFile)}`);
  });
}

function stringArrayValue(expression, sourceFile) {
  const arrayNode = unwrapExpression(expression);
  if (!ts.isArrayLiteralExpression(arrayNode)) {
    throw new Error(`Expected string array in ${regionsSource}: ${expression.getText(sourceFile)}`);
  }

  return arrayNode.elements.map((element) => stringValue(unwrapExpression(element), sourceFile));
}

function findRegionsArray(sourceFile) {
  let arrayNode;

  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === "regions" &&
      node.initializer
    ) {
      const initializer = unwrapExpression(node.initializer);

      if (ts.isArrayLiteralExpression(initializer)) {
        arrayNode = initializer;
      }

      if (
        ts.isCallExpression(initializer) &&
        ts.isPropertyAccessExpression(initializer.expression) &&
        initializer.expression.expression.getText(sourceFile) === "Object" &&
        initializer.expression.name.text === "freeze" &&
        initializer.arguments.length
      ) {
        const argument = unwrapExpression(initializer.arguments[0]);
        if (ts.isArrayLiteralExpression(argument)) {
          arrayNode = argument;
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return arrayNode;
}

function validateRegions(regions) {
  const seen = new Set();

  for (const region of regions) {
    for (const key of ["code", "isoCode", "nameRu", "nameEn"]) {
      if (!region[key]) {
        throw new Error(`Region is missing ${key}: ${JSON.stringify(region)}`);
      }
    }

    if (!Array.isArray(region.numericCodes)) {
      throw new Error(`Region numericCodes must be an array: ${JSON.stringify(region)}`);
    }

    if (!Array.isArray(region.aliases)) {
      throw new Error(`Region aliases must be an array: ${JSON.stringify(region)}`);
    }

    if (seen.has(region.code)) {
      throw new Error(`Duplicate region code: ${region.code}`);
    }
    seen.add(region.code);
  }
}

async function loadRegions() {
  const sourceText = await readFile(regionsSource, "utf8");
  const sourceFile = ts.createSourceFile(
    regionsSource,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const arrayNode = findRegionsArray(sourceFile);

  if (!arrayNode) {
    throw new Error(`Unable to find exported regions array in ${regionsSource}`);
  }

  const regions = arrayNode.elements.map((element) => {
    const objectNode = unwrapExpression(element);
    if (!ts.isObjectLiteralExpression(objectNode)) {
      throw new Error(`Expected region object in ${regionsSource}: ${element.getText(sourceFile)}`);
    }

    const region = {};
    for (const property of objectNode.properties) {
      if (!ts.isPropertyAssignment(property)) {
        continue;
      }

      const key = propertyNameText(property.name);
      const initializer = unwrapExpression(property.initializer);
      if (key === "code" || key === "isoCode" || key === "nameRu" || key === "nameEn") {
        region[key] = stringValue(initializer, sourceFile);
      }
      if (key === "numericCodes") {
        region[key] = numberArrayValue(initializer, sourceFile);
      }
      if (key === "aliases") {
        region[key] = stringArrayValue(initializer, sourceFile);
      }
    }
    return region;
  });

  validateRegions(regions);
  return regions;
}

async function assertFlagAssets(regions) {
  const missing = [];

  for (const region of regions) {
    const path = join(assetsDir, assetSlug(region), sourceAssetFileName);

    try {
      const info = await stat(path);
      if (!info.isFile() || info.size === 0) {
        missing.push(`assets/${assetSlug(region)}/${sourceAssetFileName}`);
      }
    } catch {
      missing.push(`assets/${assetSlug(region)}/${sourceAssetFileName}`);
    }
  }

  if (missing.length) {
    const formatted = missing.slice(0, 30).map((path) => `  - ${path}`).join("\n");
    const overflow = missing.length <= 30 ? "" : `\n  ... and ${missing.length - 30} more`;
    throw new Error(`Local flag assets are missing:\n${formatted}${overflow}`);
  }
}

async function removeGeneratedPath(path) {
  const target = resolve(path);
  const srcRoot = resolve(srcDir);

  if (!target.startsWith(`${srcRoot}${sep}`)) {
    throw new Error(`Refusing to remove path outside src: ${target}`);
  }

  await rm(target, { force: true, recursive: true });
}

async function cleanGeneratedSource() {
  for (const generatedPath of [
    "assets",
    "flags",
    "loaders",
    "dynamic.ts",
    "flagLoaders.ts",
    "image.ts",
    "index.ts",
    "meta.ts",
    "types.ts",
  ]) {
    await removeGeneratedPath(join(srcDir, generatedPath));
  }

  await mkdir(join(srcDir, "loaders"), { recursive: true });
}

async function buildTypes(regions) {
  const codeUnion = regions.map((region) => q(region.code)).join(" | ");

  await writeSource(join(srcDir, "types.ts"), [
    `export type RegionCode = ${codeUnion};`,
    "export type RegionInput = RegionCode | string | number;",
    "",
    "export interface RegionMeta {",
    "  readonly code: RegionCode;",
    '  readonly isoCode: `RU-${string}`;',
    "  readonly nameRu: string;",
    "  readonly nameEn: string;",
    "  readonly numericCodes: readonly number[];",
    "  readonly aliases: readonly string[];",
    "}",
    "",
    "export type IRegionMeta = RegionMeta;",
    "",
    "export type FlagImageAttributeValue = string | number | boolean | null | undefined;",
    "",
    "export interface FlagImageOptions {",
    "  readonly alt?: string;",
    '  readonly decoding?: "async" | "auto" | "sync";',
    '  readonly loading?: "eager" | "lazy";',
    "  readonly className?: string;",
    "  readonly title?: string;",
    "  readonly id?: string;",
    "  readonly width?: number;",
    "  readonly height?: number;",
    "  readonly style?: Partial<CSSStyleDeclaration>;",
    "  readonly dataset?: Record<string, FlagImageAttributeValue>;",
    "  readonly attributes?: Record<string, FlagImageAttributeValue>;",
    "}",
    "",
    "export type FlagImageFactory = (options?: FlagImageOptions) => HTMLImageElement;",
    "",
    "export interface FlagModule {",
    "  readonly src: string;",
    "  readonly regionCode: RegionCode;",
    "  readonly createImage: FlagImageFactory;",
    "  readonly default: FlagImageFactory;",
    "}",
    "",
    "export type RegionFlagModule = FlagModule;",
  ]);
}

async function buildImageHelper() {
  await writeSource(join(srcDir, "image.ts"), [
    'import type { FlagImageAttributeValue, FlagImageOptions } from "./types.js";',
    "",
    "function applyAttribute(image: HTMLImageElement, name: string, value: FlagImageAttributeValue): void {",
    "  if (value === undefined || value === null || value === false) {",
    "    image.removeAttribute(name);",
    "    return;",
    "  }",
    "",
    '  image.setAttribute(name, value === true ? "" : String(value));',
    "}",
    "",
    "/**",
    " * Создает `HTMLImageElement` для SVG-флага.",
    " *",
    " * Функция не добавляет изображение в DOM: она только создает и настраивает `<img>`.",
    ' * По умолчанию используются `loading="lazy"`, `decoding="async"` и переданный `defaultAlt`.',
    " */",
    "export function createFlagImage(src: string, defaultAlt: string, options: FlagImageOptions = {}): HTMLImageElement {",
    "  const {",
    "    alt = defaultAlt,",
    '    decoding = "async",',
    '    loading = "lazy",',
    "    className,",
    "    title,",
    "    id,",
    "    width,",
    "    height,",
    "    style,",
    "    dataset,",
    "    attributes,",
    "  } = options;",
    "",
    "  const image = new Image();",
    "  image.src = src;",
    "  image.alt = alt;",
    "  image.decoding = decoding;",
    "  image.loading = loading;",
    "",
    "  if (className !== undefined) image.className = className;",
    "  if (title !== undefined) image.title = title;",
    "  if (id !== undefined) image.id = id;",
    "  if (width !== undefined) image.width = width;",
    "  if (height !== undefined) image.height = height;",
    "",
    "  if (style) {",
    "    for (const [name, value] of Object.entries(style)) {",
    "      if (value !== undefined && value !== null) {",
    "        image.style.setProperty(name.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`), String(value));",
    "      }",
    "    }",
    "  }",
    "",
    "  if (dataset) {",
    "    for (const [name, value] of Object.entries(dataset)) {",
    "      if (value === undefined || value === null || value === false) {",
    "        delete image.dataset[name];",
    "      } else {",
    '        image.dataset[name] = value === true ? "" : String(value);',
    "      }",
    "    }",
    "  }",
    "",
    "  if (attributes) {",
    "    for (const [name, value] of Object.entries(attributes)) {",
    "      applyAttribute(image, name, value);",
    "    }",
    "  }",
    "",
    "  return image;",
    "}",
  ]);
}

async function buildFlagLoaders(regions) {
  const loaderEntries = regions.map(
    (region) => `  ${region.code}: () => import("./loaders/${assetSlug(region)}.js") as Promise<FlagModule>,`,
  );

  await writeSource(join(srcDir, "flagLoaders.ts"), [
    'import type { FlagModule, RegionCode } from "./types.js";',
    "",
    "export const flagLoaders = Object.freeze({",
    ...loaderEntries,
    "}) as Readonly<Record<RegionCode, () => Promise<FlagModule>>>;",
  ]);
}

async function buildLoaderModules(regions) {
  for (const region of regions) {
    const slug = assetSlug(region);

    await writeSource(join(srcDir, "loaders", `${slug}.ts`), [
      'import type { FlagImageOptions } from "../types.js";',
      'import { createFlagImage } from "../image.js";',
      "",
      `export const regionCode = ${q(region.code)} as const;`,
      `export const src = new URL("../flags/${slug}.svg", import.meta.url).href;`,
      "",
      "export function createImage(options?: FlagImageOptions): HTMLImageElement {",
      `  return createFlagImage(src, ${q(`Флаг ${region.nameRu}`)}, options);`,
      "}",
      "",
      "export default createImage;",
    ]);
  }
}

async function buildMeta() {
  await writeSource(join(srcDir, "meta.ts"), [
    'import { regions as sourceRegions } from "./regions.js";',
    'import type { RegionCode, RegionInput, RegionMeta } from "./types.js";',
    "",
    "/** Полный список метаданных регионов, поддерживаемых пакетом. */",
    "export const regions = Object.freeze([...sourceRegions]) as readonly RegionMeta[];",
    "",
    "/** Список всех коротких кодов регионов в порядке основного справочника. */",
    "export const regionCodes = Object.freeze(regions.map((region) => region.code)) as readonly RegionCode[];",
    "",
    "const metaByCode = new Map<RegionCode, RegionMeta>(",
    "  regions.map((region) => [region.code, region]),",
    ");",
    "",
    "const aliases = new Map<string, RegionCode>();",
    "",
    "/**",
    " * Приводит пользовательский ввод к канонической строке для поиска региона.",
    " *",
    " * Нормализация убирает пробелы по краям, отбрасывает префикс `RU-`,",
    " * заменяет пробелы и дефисы на `_` и переводит результат в верхний регистр.",
    " */",
    "export function normalizeRegionCode(input: RegionInput): string {",
    "  const normalized = String(input)",
    "    .trim()",
    '    .replace(/^RU-/i, "")',
    '    .replace(/[\\s\\-–—]+/g, "_")',
    '    .replace(/_+/g, "_")',
    "    .toUpperCase();",
    "",
    '  return /^\\d+$/.test(normalized) ? String(Number(normalized)) : normalized;',
    "}",
    "",
    "function addAlias(alias: RegionInput, code: RegionCode): void {",
    "  aliases.set(normalizeRegionCode(alias), code);",
    "}",
    "",
    "for (const region of regions) {",
    "  addAlias(region.code, region.code);",
    "  addAlias(region.isoCode, region.code);",
    "  addAlias(region.nameRu, region.code);",
    "  addAlias(region.nameEn, region.code);",
    "",
    "  for (const numericCode of region.numericCodes) {",
    "    addAlias(numericCode, region.code);",
    '    addAlias(String(numericCode).padStart(2, "0"), region.code);',
    "  }",
    "",
    "  for (const alias of region.aliases) {",
    "    addAlias(alias, region.code);",
    "  }",
    "}",
    "",
    "/** Находит канонический короткий код региона по коду, ISO-коду, номеру, названию или алиасу. */",
    "export function resolveRegionCode(input: RegionInput): RegionCode | undefined {",
    "  return aliases.get(normalizeRegionCode(input));",
    "}",
    "",
    "/** Проверяет, является ли входное значение каноническим коротким кодом региона. */",
    "export function isRegionCode(input: RegionInput): input is RegionCode {",
    '  return typeof input === "string" && regionCodes.includes(input as RegionCode);',
    "}",
    "",
    "/** Возвращает метаданные региона по любому поддерживаемому вводу. */",
    "export function getRegionMeta(input: RegionInput): RegionMeta | undefined {",
    "  const code = resolveRegionCode(input);",
    "  return code ? metaByCode.get(code) : undefined;",
    "}",
  ]);
}

async function buildDynamic() {
  await writeSource(join(srcDir, "dynamic.ts"), [
    'import type { FlagImageOptions, FlagModule, RegionInput } from "./types.js";',
    'import { flagLoaders } from "./flagLoaders.js";',
    'import { resolveRegionCode } from "./meta.js";',
    "",
    "/** Возвращает lazy-loader модуля флага для переданного региона. */",
    "export function getFlagModuleLoader(input: RegionInput): (() => Promise<FlagModule>) | undefined {",
    "  const code = resolveRegionCode(input);",
    "  return code ? flagLoaders[code] : undefined;",
    "}",
    "",
    "/** Алиас для `getFlagModuleLoader` с более явным названием для регионов. */",
    "export const getRegionFlagModuleLoader = getFlagModuleLoader;",
    "",
    "/** Лениво импортирует модуль флага региона. */",
    "export async function loadFlagModule(input: RegionInput): Promise<FlagModule> {",
    "  const loader = getFlagModuleLoader(input);",
    "  if (!loader) {",
    "    throw new Error(`Unknown Russian region flag: ${String(input)}`);",
    "  }",
    "  return loader();",
    "}",
    "",
    "/** Алиас для `loadFlagModule` с более явным названием для регионов. */",
    "export const loadRegionFlagModule = loadFlagModule;",
    "",
    "/** Лениво загружает флаг региона и возвращает готовый `HTMLImageElement`. */",
    "export async function loadFlagImage(input: RegionInput, options?: FlagImageOptions): Promise<HTMLImageElement> {",
    "  const module = await loadFlagModule(input);",
    "  return module.createImage(options);",
    "}",
    "",
    "/** Алиас для `loadFlagImage` с более явным названием для регионов. */",
    "export const loadRegionFlagImage = loadFlagImage;",
    "",
    "/** Алиас для `loadFlagImage`. */",
    "export const loadFlag = loadFlagImage;",
    "",
    "/** Запускает загрузку модуля флага без ожидания результата. */",
    "export function preloadFlag(input: RegionInput): void {",
    "  void getFlagModuleLoader(input)?.();",
    "}",
    "",
    "/** Алиас для `preloadFlag` с более явным названием для регионов. */",
    "export const preloadRegionFlag = preloadFlag;",
  ]);
}

async function buildIndex() {
  await writeSource(join(srcDir, "index.ts"), [
    'export * from "./types.js";',
    'export * from "./meta.js";',
    'export * from "./image.js";',
    'export * from "./dynamic.js";',
  ]);
}

const regions = await loadRegions();

await assertFlagAssets(regions);
await cleanGeneratedSource();
await buildTypes(regions);
await buildImageHelper();
await buildLoaderModules(regions);
await buildFlagLoaders(regions);
await buildMeta();
await buildDynamic();
await buildIndex();

console.log("generated ts src:", `${regions.length} regions`);
