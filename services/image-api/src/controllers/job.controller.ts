
import type { Request, Response, NextFunction } from 'express';
import {
  findImageJobById,
} from '../repositories/image.repository';
import { getObject } from '../services/storage.service';
import { AppError } from '../utils/app-error';
import { pipeline } from 'node:stream/promises';

const isValidUUID = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

const getJobId = (value: string | undefined) => {
  if (!value || !isValidUUID(value)) {
    throw new AppError(400, 'Invalid job ID.');
  }

  return value;
};

export const getJobStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const jobId = getJobId(req.params.id);

    const result = await findImageJobById(jobId);

    if (!result) {
      throw new AppError(404, 'Image job not found.');
    }

    const { processedImage, ...job } = result;

    return res.status(200).json({
      success: true,
      data: {
        ...job,
        processedImage: processedImage
          ? {
              ...processedImage,
              fileSize: processedImage.fileSize.toString(),
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getJobResult = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const jobId = getJobId(req.params.id);

    const result = await findImageJobById(jobId);

    if (!result) {
      throw new AppError(404, 'Image job not found.');
    }

    if (
      result.status !== 'completed' ||
      !result.processedImage
    ) {
      throw new AppError(
        409,
        'Processed image is not available yet.',
      );
    }

    const object = await getObject(
      result.processedImage.outputImageKey,
    );

    if (!object.Body) {
      throw new AppError(404, 'Processed image not found.');
    }

    res.setHeader(
      'Content-Type',
      `image/${result.processedImage.format}`,
    );

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="result.${result.processedImage.format}"`,
    );

    if (object.ContentLength !== undefined) {
      res.setHeader('Content-Length', object.ContentLength);
    }

    await pipeline(
      object.Body as NodeJS.ReadableStream,
      res,
    );
  } catch (error) {
    next(error);
  }
};
