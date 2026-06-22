import assert from "node:assert/strict";
import {
  getRegionMeta,
  isRegionCode,
  normalizeRegionCode,
  regionCodes,
  regions,
  resolveRegionCode,
} from "../dist/meta.js";

assert.ok(Object.isFrozen(regions), "regions should be frozen");
assert.ok(Object.isFrozen(regionCodes), "regionCodes should be frozen");
assert.equal(regions.length, 89);
assert.equal(regionCodes.length, regions.length);
assert.deepEqual(
  regionCodes,
  regions.map((region) => region.code),
);
assert.equal(new Set(regionCodes).size, regionCodes.length);

assert.equal(normalizeRegionCode("  ru-ta  "), "TA");
assert.equal(normalizeRegionCode("saint petersburg"), "SAINT_PETERSBURG");
assert.equal(normalizeRegionCode("Северная Осетия — Алания"), "СЕВЕРНАЯ_ОСЕТИЯ_АЛАНИЯ");
assert.equal(normalizeRegionCode(16), "16");
assert.equal(normalizeRegionCode("016"), "16");

for (const region of regions) {
  assert.equal(resolveRegionCode(region.code), region.code);
  assert.equal(resolveRegionCode(region.isoCode), region.code);
  assert.equal(resolveRegionCode(region.nameRu), region.code);
  assert.equal(resolveRegionCode(region.nameEn), region.code);

  for (const numericCode of region.numericCodes) {
    assert.equal(resolveRegionCode(numericCode), region.code);
    assert.equal(resolveRegionCode(String(numericCode).padStart(2, "0")), region.code);
  }

  for (const alias of region.aliases) {
    assert.equal(resolveRegionCode(alias.toLowerCase()), region.code);
  }
}

assert.equal(resolveRegionCode("16"), "TA");
assert.equal(resolveRegionCode("016"), "TA");
assert.equal(resolveRegionCode("tatarstan"), "TA");
assert.equal(resolveRegionCode("Республика Татарстан"), "TA");
assert.equal(resolveRegionCode("Санкт Петербург"), "SPE");
assert.equal(resolveRegionCode("unknown"), undefined);

assert.equal(isRegionCode("TA"), true);
assert.equal(isRegionCode("RU-TA"), false);
assert.equal(isRegionCode("ta"), false);
assert.equal(isRegionCode(16), false);

assert.equal(getRegionMeta("RU-TA")?.nameRu, "Республика Татарстан");
assert.equal(getRegionMeta(16)?.isoCode, "RU-TA");
assert.equal(getRegionMeta("unknown"), undefined);
