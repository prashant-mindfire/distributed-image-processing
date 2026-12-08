import { Router } from 'express';
import { uploadAndProcessImage } from '../controllers/image.controller';
import { imageUpload } from '../middleware/upload.middleware';

const router = Router();

router.post(
  '/process',
  imageUpload.single('image'),
  uploadAndProcessImage,
);

export default router;
