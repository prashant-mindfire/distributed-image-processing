import { Router } from 'express';
import {
  getJobStatus,
  getJobResult,
} from '../controllers/job.controller';

const router = Router();

router.get('/:id', getJobStatus);
router.get('/:id/result', getJobResult);

export default router;
