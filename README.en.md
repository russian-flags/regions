# @russian-flags/regions

[Russian version](./README.md)

Native ESM collection of SVG flags for Russian regions. The package can be used as an npm dependency in JavaScript/TypeScript projects or as a set of standalone SVG files and lazy loaders without React.

The package includes 89 regions: republics, krais, oblasts, federal cities, the autonomous oblast, and autonomous okrugs.

## Preview

| Region | Code | ISO code | Vehicle code | Flag |
| --- | --- | --- | --- | --- |
| Saint Petersburg | `SPE` | `RU-SPE` | `78` | <img src="./assets/spe/index.svg" width="160" alt="Flag of Saint Petersburg"> |
| Moscow | `MOW` | `RU-MOW` | `77` | <img src="./assets/mow/index.svg" width="160" alt="Flag of Moscow"> |
| Sevastopol | `SEV` | `RU-SEV` | `92`, `93` | <img src="./assets/sev/index.svg" width="160" alt="Flag of Sevastopol"> |
| Novosibirsk Oblast | `NVS` | `RU-NVS` | `54` | <img src="./assets/nvs/index.svg" width="160" alt="Flag of Novosibirsk Oblast"> |

## Features

- 89 local SVG flags bundled with the package.
- ESM build with TypeScript declarations.
- Lazy loaders for every flag.
- Region lookup by short code, ISO code, vehicle registration code, name, or alias.
- Direct SVG imports through `flags/<code>` or `svg/<code>`.
- Works with plain JavaScript, TypeScript, and modern bundlers.

## Installation

```bash
npm install @russian-flags/regions
```

For local checks from the project directory:

```bash
npm install .
```

## Quick Start

```js
import { loadFlag, regions } from "@russian-flags/regions";

console.log(regions[0]);
// {
//   code: "AD",
//   isoCode: "RU-AD",
//   nameRu: "Республика Адыгея",
//   nameEn: "Republic of Adygea",
//   numericCodes: [1],
//   aliases: ["ADYGEA", "АДЫГЕЯ"]
// }

const image = await loadFlag("TA", {
  alt: "Flag of the Republic of Tatarstan",
  className: "flag",
});

document.body.append(image);
```

`loadFlag` is an alias for `loadFlagImage`. It lazy-imports the requested flag module, creates an `<img>`, and uses `loading="lazy"` plus `decoding="async"` by default.

## Direct SVG Imports

If you only need the SVG file, import it directly. File entry points use lowercase codes:

```js
import tatarstanFlag from "@russian-flags/regions/flags/ta";
import tatarstanSvg from "@russian-flags/regions/svg/ta";

console.log(tatarstanFlag);
console.log(tatarstanSvg);
```

The extension form is also supported:

```js
import tatarstanFlag from "@russian-flags/regions/flags/ta.svg";
import tatarstanSvg from "@russian-flags/regions/svg/ta.svg";
```

`flags/<code>` and `svg/<code>` point to the same file inside the package:

```text
dist/flags/<code>.svg
```

After publishing, the package can also be used as an SVG source through an npm CDN:

```html
<img src="https://unpkg.com/@russian-flags/regions/dist/flags/ta.svg" alt="Flag of the Republic of Tatarstan" />
```

## Region Lookup

Most functions accept:

- short code: `"TA"`;
- ISO code: `"RU-TA"`;
- vehicle registration code: `16`, `"16"`, or `"016"`;
- Russian or English name;
- metadata alias, for example `"TATARSTAN"`.

```js
import {
  getRegionMeta,
  regionCodes,
  regions,
  resolveRegionCode,
} from "@russian-flags/regions";

console.log(regions.length); // 89
console.log(regionCodes.includes("TA")); // true

console.log(resolveRegionCode("RU-TA")); // "TA"
console.log(resolveRegionCode(16)); // "TA"
console.log(resolveRegionCode("tatarstan")); // "TA"
console.log(resolveRegionCode("Республика Татарстан")); // "TA"
console.log(resolveRegionCode("unknown")); // undefined

console.log(getRegionMeta("RU-TA")?.nameEn); // "Republic of Tatarstan"
```

Input is normalized by trimming whitespace, removing the `RU-` prefix, ignoring case, and converting spaces or dashes to `_`.

## Lazy List Rendering

```js
import { loadFlag, regions } from "@russian-flags/regions";

for (const region of regions) {
  const row = document.createElement("tr");
  row.dataset.code = region.code;
  row.textContent = region.nameEn;
  document.querySelector("tbody").append(row);
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;

    observer.unobserve(entry.target);

    loadFlag(entry.target.dataset.code).then((image) => {
      entry.target.append(image);
    });
  }
});

document
  .querySelectorAll("tr[data-code]")
  .forEach((row) => observer.observe(row));
```

## Preload

`preloadFlag` starts loading a flag module without waiting for the result. This is useful on `hover`, `focus`, or shortly before a row enters the viewport.

```js
import { preloadFlag } from "@russian-flags/regions";

button.addEventListener("pointerenter", () => {
  preloadFlag("TA");
});
```

Unknown values are ignored and do not throw.

## API

| Export | Description |
| --- | --- |
| `regions` | Metadata array `{ code, isoCode, nameRu, nameEn, numericCodes, aliases }`. |
| `regionCodes` | Array of all supported short region codes. |
| `normalizeRegionCode(input)` | Normalizes user input before lookup. |
| `resolveRegionCode(input)` | Returns a short region code from a code, ISO code, number, name, or alias. |
| `isRegionCode(input)` | Type guard for canonical `RegionCode`. |
| `getRegionMeta(input)` | Returns region metadata or `undefined`. |
| `getFlagModuleLoader(input)` | Returns a lazy flag module loader or `undefined`. |
| `getRegionFlagModuleLoader(input)` | Alias for `getFlagModuleLoader`. |
| `loadFlagModule(input)` | Lazy-imports a flag module. Throws for unknown values. |
| `loadRegionFlagModule(input)` | Alias for `loadFlagModule`. |
| `loadFlagImage(input, options)` | Loads a flag and returns an `HTMLImageElement`. |
| `loadRegionFlagImage(input, options)` | Alias for `loadFlagImage`. |
| `loadFlag(input, options)` | Alias for `loadFlagImage`. |
| `preloadFlag(input)` | Starts loading a module without awaiting it. |
| `preloadRegionFlag(input)` | Alias for `preloadFlag`. |
| `createFlagImage(src, defaultAlt, options)` | Creates and configures an `<img>` for an SVG flag. |

## Types

The package ships `.d.ts` files and exports the main types:

```ts
import type {
  FlagImageOptions,
  FlagModule,
  RegionCode,
  RegionInput,
  RegionMeta,
} from "@russian-flags/regions";
```

`FlagImageOptions` supports:

| Field | Purpose |
| --- | --- |
| `alt` | Image alt text. |
| `decoding` | `HTMLImageElement.decoding` value. |
| `loading` | `HTMLImageElement.loading` value. |
| `className` | Image CSS class. |
| `title` | `title` attribute. |
| `id` | `id` attribute. |
| `width`, `height` | Image dimensions. |
| `style` | Inline styles. |
| `dataset` | `data-*` values. |
| `attributes` | Arbitrary HTML attributes. |

## Compatibility

The package targets modern ESM projects and browser environments. `loadFlag`, `loadFlagImage`, and `createFlagImage` create `HTMLImageElement`, so they require a DOM.

Metadata exports (`regions`, `regionCodes`, `resolveRegionCode`, `getRegionMeta`) can be used separately for lookup, autocomplete, or generating lists of available flags.

## Demo

```bash
cd examples
npm install
npm run dev
```

Vite opens the example page in the browser. The example installs the package from the repository root through `file:..` and imports `@russian-flags/regions` the same way a consumer app would.

## Development

```bash
npm install
npm run build
npm test
npm run typecheck
npm run pack:dry
```

Build steps:

1. `scripts/build-source.js` reads `src/regions.ts`, checks `assets/<code>/index.svg`, and generates TypeScript sources.
2. `scripts/build.js` builds JavaScript with `esbuild` and copies SVG files to `dist/flags/<code>.svg`.
3. `tsc -p tsconfig.build.json` emits `.d.ts` files into `dist`.

To add a new region, add a record to `src/regions.ts`, place the SVG at `assets/<code-in-lowercase>/index.svg`, and run the build.

## Repository

- GitHub: <https://github.com/russian-flags/regions>
- Issues: <https://github.com/russian-flags/regions/issues>

## License

Package code is distributed under the MIT license. SVG flags are not covered by the code MIT license and keep their original licenses.
