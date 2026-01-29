import type { AgeRange } from "@aws-sdk/client-rekognition";

function mid(r: AgeRange) {
  return ((r.Low ?? 0) + (r.High ?? 0)) / 2;
}

export function compareAgeRanges(
  a: AgeRange,
  b: AgeRange
): "A older" | "B older" | "uncertain" {
  const aLow = a.Low ?? 0, aHigh = a.High ?? 0;
  const bLow = b.Low ?? 0, bHigh = b.High ?? 0;

  // Strong rule: non-overlapping ranges
  if (aLow > bHigh) return "A older";
  if (bLow > aHigh) return "B older";

  // Softer rule: midpoint margin
  const marginYears = 1.5; // tune; kids often need a bigger margin
  const am = mid(a), bm = mid(b);

  if (am > bm + marginYears) return "A older";
  if (bm > am + marginYears) return "B older";
  return "uncertain";
}
