import { RequestHandler } from 'express';
import { processImage } from '../services/image.service';
import { AppError } from '../utils/app-error';

export const uploadAndProcessImage: RequestHandler = async (
  req,
  res,
) => {
  if (!req.file) {
    throw new AppError(400, 'Please upload an image.');
  }

  let operations: unknown = [];

  if (req.body.operations !== undefined) {
    try {
      operations = JSON.parse(req.body.operations);
    } catch {
      throw new AppError(400, 'Operations must contain valid JSON.');
    }
  }

  const job = await processImage({
    buffer: req.file.buffer,
    originalFilename: req.file.originalname,
    contentType: req.file.mimetype,
    operations,
  });

  res.status(202).json({
    success: true,
    message: 'Image uploaded and processing job created.',
    data: {
      jobId: job.id,
      status: job.status,
      createdAt: job.created_at,
    },
  });
};
