import { randomUUID } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { createImageJob } from '../repositories/image.repository';
import {
  uploadObject,
  deleteObject,
} from './storage.service';
import { validateOperations } from '../utils/operation-validator';
import { AppError } from '../utils/app-error';
import { ImageOperation } from '../types/image';

interface ProcessImageInput {
  buffer: Buffer;
  originalFilename: string;
  contentType: string;
  operations: ImageOperation[];
}

export const processImage = async ({
  buffer,
  originalFilename,
  contentType,
  operations,
}: ProcessImageInput) => {
  validateOperations(operations);

  let metadata;

  try {
    metadata = await sharp(buffer, {
      limitInputPixels: 25_000_000,
    }).metadata();
  } catch {
    throw new AppError(400, 'Invalid image file.');
  }

  if (!metadata.width || !metadata.height) {
    throw new AppError(400, 'Unable to read image dimensions.');
  }

  if (!metadata.format) {
    throw new AppError(400, 'Unsupported image format.');
  }

  const jobId = randomUUID();

  const safeFilename = path
    .basename(originalFilename)
    .replace(/[^a-zA-Z0-9._-]/g, '_');

  const originalImageKey =
    `originals/${jobId}/${safeFilename}`;

  await uploadObject(
    originalImageKey,
    buffer,
    contentType,
  );

  try {
    const job = await createImageJob({
      originalFilename: safeFilename,
      originalImageKey,
      operations,
      width: metadata.width,
      height: metadata.height,
    });

    return job;
  } catch (error) {
    try {
      await deleteObject(originalImageKey);
    } catch (cleanupError) {
      console.error(
        'Failed to clean up uploaded RustFS object:',
        cleanupError,
      );
    }

    throw error;
  }
};
