import { S3Client } from '@aws-sdk/client-s3';

export const IMAGE_BUCKET = process.env.MINIO_BUCKET || 'images';

export const minioClient = new S3Client({
  endpoint: process.env.MINIO_ENDPOINT,
  region: process.env.MINIO_REGION || 'us-east-1',

  credentials: {
    accessKeyId: process.env.MINIO_ROOT_USER!,
    secretAccessKey: process.env.MINIO_ROOT_PASSWORD!,
  },

  forcePathStyle: true,
});
