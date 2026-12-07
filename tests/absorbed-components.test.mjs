import test from "node:test";
import assert from "node:assert/strict";
import {
  encodeQrMatrix,
  computeMagneticOffset,
  resolveSlideProgress,
  sampleSparkSeries,
  describeArcPath,
} from "../packages/effects/index.js";

test("encodeQrMatrix generates deterministic ISO/IEC 18004 matrices across versions and ecc levels", () => {
  const m0 = encodeQrMatrix("OHLAO-QR-1", { ecc: "M" });
  assert.equal(m0.version, 1);
  assert.equal(m0.size, 21);

  const m1 = encodeQrMatrix("https://ohlao.dev", { ecc: "M" });
  const m2 = encodeQrMatrix("https://ohlao.dev", { ecc: "M" });
  assert.equal(m1.version, 2);
  assert.equal(m1.size, 25);
  assert.equal(m1.modules.length, 25 * 25);
  assert.deepEqual(m1.modules, m2.modules);

  // Finder pattern top-left dark pixel
  assert.equal(m1.modules[0], 1);
  assert.equal(m1.modules[1], 1);

  const high = encodeQrMatrix("https://ohlao.dev/design-assets/long-payload-string-check-version", {
    ecc: "H",
  });
  assert.ok(high.version >= 4);
  assert.equal(high.size, 17 + high.version * 4);
  assert.equal(high.modules.length, high.size * high.size);

  // Overlong payload safely truncates instead of throwing
  const huge = encodeQrMatrix("X".repeat(800), { ecc: "L" });
  assert.equal(huge.version, 10);
  assert.equal(huge.size, 57);
});

test("interaction math helpers bound magnetic offsets, slide confirmation, spark series, and arcs", () => {
  const rect = { left: 100, top: 100, width: 100, height: 40 };
  const inside = computeMagneticOffset(175, 130, rect, { strength: 12, radius: 140 });
  assert.equal(inside.active, true);
  assert.ok(inside.x > 0 && inside.x <= 12);
  assert.ok(inside.y > 0 && inside.y <= 12);

  const outside = computeMagneticOffset(500, 500, rect, { radius: 120 });
  assert.equal(outside.active, false);
  assert.equal(outside.x, 0);
  assert.equal(outside.y, 0);

  const lowSlide = resolveSlideProgress(80, 200, 0.86);
  assert.equal(lowSlide.confirmed, false);
  assert.equal(lowSlide.progress, 0.4);

  const highSlide = resolveSlideProgress(180, 200, 0.86);
  assert.equal(highSlide.confirmed, true);
  assert.equal(highSlide.progress, 0.9);

  const spark = sampleSparkSeries([10, 20, 15, 30], 320, 120, 12);
  assert.equal(spark.points.length, 4);
  assert.ok(spark.linePath.startsWith("M "));
  assert.ok(spark.areaPath.endsWith(" Z"));

  const arc = describeArcPath(80, 82, 58, -130, 130);
  assert.ok(arc.startsWith("M ") && arc.includes(" A 58.00 58.00 "));
});
