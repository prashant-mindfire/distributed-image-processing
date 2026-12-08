import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { createImageJob } from '../repositories/image.repository';
import { uploadObject, deleteObject } from './storage.service';
import { validateOperations } from '../utils/operation-validator';
import { ImageOperation } from '../types/image.types';
import { AppError } from '../utils/app-error';

interface ProcessImageInput {
  buffer: Buffer;
  originalFilename: string;
  contentType: string;
  operations: unknown;
}

const MAX_IMAGE_PIXELS = 25_000_000;

export const processImage = async ({
  buffer,
  originalFilename,
  contentType,
  operations,
}: ProcessImageInput) => {
  const validatedOperations: ImageOperation[] =
    validateOperations(operations);

  let metadata: sharp.Metadata;

  try {
    metadata = await sharp(buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
    }).metadata();
  } catch {
    throw new AppError(400, 'Uploaded file is not a valid image.');
  }

  if (!metadata.width || !metadata.height || !metadata.format) {
    throw new AppError(400, 'Unable to read image dimensions or format.');
  }

  const jobId = randomUUID();

  const safeFilename = originalFilename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 200);

  const originalImageKey =
    `originals/${jobId}/${safeFilename}`;

  await uploadObject({
    key: originalImageKey,
    buffer,
    contentType,
  });

  try {
    const job = await createImageJob({
      id: jobId,
      originalFilename: safeFilename,
      originalImageKey,
      operations: validatedOperations,
      width: metadata.width,
      height: metadata.height,
    });

    return job;
  } catch (error) {
    try {
      await deleteObject(originalImageKey);
    } catch (cleanupError) {
      console.error(
        'Failed to clean up original image from MinIO:',
        cleanupError,
      );
    }

    throw error;
  }
};
