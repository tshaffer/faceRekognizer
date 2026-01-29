import { fromIni } from "@aws-sdk/credential-providers";
import { RekognitionClient } from "@aws-sdk/client-rekognition";
import { AWS_PROFILE, AWS_REGION } from "./config.js";

export const rek = new RekognitionClient({
  region: AWS_REGION,
  credentials: fromIni({ profile: AWS_PROFILE }),
});

