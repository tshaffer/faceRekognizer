import { analyzePhoto } from "./analyzePhoto.js";
import { compareAgeRanges } from "./compare.js";

async function main() {
  const [, , keyA, keyB] = process.argv;
  if (!keyA) {
    console.error("Usage: tsx src/cli.ts <s3KeyA> [s3KeyB]");
    process.exit(1);
  }

  const a = await analyzePhoto(keyA);
  console.log("\nA:");
  console.log({
    s3Key: a.s3Key,
    match: a.match,
    ageRange: `${a.ageRange.Low}-${a.ageRange.High}`,
    midpoint: a.midpoint.toFixed(1),
  });

  if (keyB) {
    const b = await analyzePhoto(keyB);
    console.log("\nB:");
    console.log({
      s3Key: b.s3Key,
      match: b.match,
      ageRange: `${b.ageRange.Low}-${b.ageRange.High}`,
      midpoint: b.midpoint.toFixed(1),
    });

    console.log("\nCompare:", compareAgeRanges(a.ageRange, b.ageRange));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
