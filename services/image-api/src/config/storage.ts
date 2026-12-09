import { S3Client } from '@aws-sdk/client-s3';

export const IMAGE_BUCKET =
  process.env.RUSTFS_BUCKET_NAME || 'image-processing-bucket';

export const rustfsClient = new S3Client({
  endpoint: process.env.RUSTFS_STORAGE_ENDPOINT || 'http://localhost:9000',

  region: process.env.RUSTFS_REGION || 'us-east-1',

  credentials: {
    accessKeyId: process.env.RUSTFS_ACCESS_KEY!,
    secretAccessKey: process.env.RUSTFS_SECRET_KEY!,
  },

  // Required for S3-compatible services using path-style URLs.
  forcePathStyle: true,
});
