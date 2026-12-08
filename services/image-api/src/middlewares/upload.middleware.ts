import multer from 'multer';
import { AppError } from '../utils/app-error';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/tiff',
  'image/avif',
];

export const imageUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(
        new AppError(
          400,
          'Only JPEG, PNG, WebP, TIFF and AVIF images are allowed.',
        ),
      );
    }

    callback(null, true);
  },
});
