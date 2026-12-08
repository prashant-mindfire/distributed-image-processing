import {
  ErrorRequestHandler,
} from 'express';
import multer from 'multer';
import { AppError } from '../utils/app-error';

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  console.error('API Error:', error);

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must not exceed 20 MB.'
        : error.message;

    res.status(400).json({
      success: false,
      message,
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};
