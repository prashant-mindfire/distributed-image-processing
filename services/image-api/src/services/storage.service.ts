import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { minioClient, IMAGE_BUCKET } from '../config/storage';

interface UploadObjectInput {
  key: string;
  buffer: Buffer;
  contentType: string;
}

export const uploadObject = async ({
  key,
  buffer,
  contentType,
}: UploadObjectInput): Promise<void> => {
  await minioClient.send(
    new PutObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );
};

export const getObject = async (key: string) => {
  return minioClient.send(
    new GetObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: key,
    }),
  );
};

export const deleteObject = async (key: string): Promise<void> => {
  await minioClient.send(
    new DeleteObjectCommand({
      Bucket: IMAGE_BUCKET,
      Key: key,
    }),
  );
};
