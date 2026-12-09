import { ImageOperation } from "./image";

export interface ImageProcessingMessage {
  jobId: string;
  imageKey: string;
  operations: ImageOperation[];
  attemptNumber: number;
  maxAttempts: number;
  createdAt: string;
}
