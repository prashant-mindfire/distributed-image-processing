import { RequestHandler } from 'express';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { findImageJobById } from '../repositories/image.repository';
import { getObject } from '../services/storage.service';
import { AppError } from '../utils/app-error';

const getJobId = (value: string): string => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(value)) {
    throw new AppError(400, 'Invalid job ID.');
  }

  return value;
};

export const getJobStatus: RequestHandler = async (req, res) => {
  const jobId = getJobId(req.params.id);

  const result = await findImageJobById(jobId);

  if (!result) {
    throw new AppError(404, 'Image processing job not found.');
  }

  const { job, processedImage } = result;

  res.status(200).json({
    success: true,
    data: {
      id: job.id,
      originalFilename: job.original_filename,
      status: job.status,
      operations: job.operations,
      dimensions: {
        width: job.width,
        height: job.height,
      },
      attempts: {
        completed: job.attempts_count,
        maximum: job.max_attempts,
      },
      errorMessage: job.error_message,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
      startedAt: job.started_at,
      completedAt: job.completed_at,
      result: processedImage
        ? {
            format: processedImage.format,
            width: processedImage.width,
            height: processedImage.height,
            fileSize: processedImage.file_size,
          }
        : null,
    },
  });
};

export const getJobResult: RequestHandler = async (req, res, next) => {
  const jobId = getJobId(req.params.id);

  const result = await findImageJobById(jobId);

  if (!result) {
    throw new AppError(404, 'Image processing job not found.');
  }

  const { job, processedImage } = result;

  if (job.status !== 'completed' || !processedImage) {
    throw new AppError(
      409,
      `Processed image is not available. Current status: ${job.status}.`,
    );
  }

  const object = await getObject(processedImage.output_image_key);

  if (!object.Body) {
    throw new AppError(404, 'Processed image not found in storage.');
  }

  const format = processedImage.format.toLowerCase();

  const contentTypes: Record<string, string> = {
    jpeg: 'image/jpeg',
    jpg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    avif: 'image/avif',
    tiff: 'image/tiff',
  };

  res.setHeader(
    'Content-Type',
    contentTypes[format] || 'application/octet-stream',
  );

  res.setHeader(
    'Content-Disposition',
    `inline; filename="processed-${jobId}.${format}"`,
  );

  if (object.ContentLength !== undefined) {
    res.setHeader('Content-Length', object.ContentLength);
  }

  try {
    await pipeline(object.Body as Readable, res);
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    } else {
      res.destroy(error as Error);
    }
  }
};
