import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import {
  IMAGE_BUCKET,
  rustfsClient,
} from '../config/storage';

export const uploadObject = async (
  objectKey: string,
  buffer: Buffer,
  contentType: string,
): Promise<void> => {
  await rustfsClient.send(
    new PutObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
    }),
  );
};

export const getObject = async (objectKey: string) => {
  return rustfsClient.send(
    new GetObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: objectKey,
    }),
  );
};

export const deleteObject = async (
  objectKey: string,
): Promise<void> => {
  await rustfsClient.send(
    new DeleteObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: objectKey,
    }),
  );
};

export const checkStorageConnection = async (): Promise<void> => {
  await rustfsClient.send(
    new HeadBucketCommand({
      Bucket: IMAGE_BUCKET,
    }),
  );
};
