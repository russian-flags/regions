import assert from "node:assert/strict";
import {
  getFlagModuleLoader,
  getRegionFlagModuleLoader,
  loadFlag,
  loadFlagImage,
  loadFlagModule,
  loadRegionFlagImage,
  loadRegionFlagModule,
  preloadFlag,
  preloadRegionFlag,
} from "../dist/dynamic.js";
import { installTestImage } from "./helpers/test-image.js";

const ImageCtor = installTestImage();

assert.equal(loadFlag, loadFlagImage);
assert.equal(loadRegionFlagImage, loadFlagImage);
assert.equal(loadRegionFlagModule, loadFlagModule);
assert.equal(getRegionFlagModuleLoader, getFlagModuleLoader);
assert.equal(preloadRegionFlag, preloadFlag);

const tatarstanLoader = getFlagModuleLoader("TA");
assert.equal(typeof tatarstanLoader, "function");
assert.equal(getFlagModuleLoader(" ru-ta "), tatarstanLoader);
assert.equal(getFlagModuleLoader(16), tatarstanLoader);
assert.equal(getFlagModuleLoader("tatarstan"), tatarstanLoader);
assert.equal(getFlagModuleLoader("Республика Татарстан"), tatarstanLoader);
assert.equal(getFlagModuleLoader("unknown"), undefined);

assert.doesNotThrow(() => preloadFlag("TA"));
assert.doesNotThrow(() => preloadRegionFlag("unknown"));

const tatarstanModule = await loadFlagModule("Республика Татарстан");
assert.equal(tatarstanModule.default, tatarstanModule.createImage);
assert.equal(tatarstanModule.regionCode, "TA");
assert.equal(typeof tatarstanModule.createImage, "function");
assert.ok(tatarstanModule.src.endsWith("/flags/ta.svg"));

const moduleImage = tatarstanModule.createImage({ className: "module-image" });
assert.ok(moduleImage instanceof ImageCtor);
assert.equal(moduleImage.className, "module-image");
assert.ok(moduleImage.src.endsWith("/flags/ta.svg"));

const loadedImage = await loadFlagImage("RU-TA", {
  alt: "Lazy Tatarstan",
  className: "loaded-image",
});
assert.ok(loadedImage instanceof ImageCtor);
assert.equal(loadedImage.alt, "Lazy Tatarstan");
assert.equal(loadedImage.className, "loaded-image");
assert.equal(loadedImage.loading, "lazy");
assert.equal(loadedImage.decoding, "async");
assert.ok(loadedImage.src.endsWith("/flags/ta.svg"));

const aliasImage = await loadFlag(16, { alt: "Alias Tatarstan" });
assert.ok(aliasImage instanceof ImageCtor);
assert.equal(aliasImage.alt, "Alias Tatarstan");

await assert.rejects(
  () => loadFlagModule("unknown"),
  /Unknown Russian region flag: unknown/,
);
await assert.rejects(
  () => loadFlagImage("unknown"),
  /Unknown Russian region flag: unknown/,
);
