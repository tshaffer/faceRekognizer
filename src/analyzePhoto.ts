import {
  DetectFacesCommand,
  SearchFacesByImageCommand,
  type AgeRange,
} from "@aws-sdk/client-rekognition";
import { rek } from "./rekognitionClient.js";
import { COLLECTION_ID, S3_BUCKET } from "./config.js";

export type MatchInfo = {
  similarity: number | undefined;
  externalImageId: string | undefined;
  faceId: string | undefined;
};

export type PhotoAnalysis = {
  s3Key: string;
  match: MatchInfo;
  ageRange: AgeRange;
  midpoint: number;
};

function midpoint(range: AgeRange): number {
  const low = range.Low ?? 0;
  const high = range.High ?? 0;
  return (low + high) / 2;
}

export async function analyzePhoto(s3Key: string): Promise<PhotoAnalysis> {
  // 1) Identity match
  const search = await rek.send(
    new SearchFacesByImageCommand({
      CollectionId: COLLECTION_ID,
      Image: { S3Object: { Bucket: S3_BUCKET, Name: s3Key } },
      FaceMatchThreshold: 90,
      MaxFaces: 1,
    })
  );

  const best = search.FaceMatches?.[0];
  const match: MatchInfo = {
    similarity: best?.Similarity,
    externalImageId: best?.Face?.ExternalImageId,
    faceId: best?.Face?.FaceId,
  };

  // 2) AgeRange
  const detect = await rek.send(
    new DetectFacesCommand({
      Image: { S3Object: { Bucket: S3_BUCKET, Name: s3Key } },
      Attributes: ["ALL"],
    })
  );

  const face = detect.FaceDetails?.[0];
  if (!face?.AgeRange?.Low || !face?.AgeRange?.High) {
    throw new Error(`No AgeRange detected for ${s3Key}`);
  }

  return {
    s3Key,
    match,
    ageRange: face.AgeRange,
    midpoint: midpoint(face.AgeRange),
  };
}
