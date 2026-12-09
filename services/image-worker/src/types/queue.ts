export interface ImageOperation {
  type:
    | 'resize'
    | 'grayscale'
    | 'blur'
    | 'edge'
    | 'brightness'
    | 'contrast';

  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  sigma?: number;
  value?: number;
}

export interface ImageProcessingMessage {
  jobId: string;
  imageKey: string;
  operations: ImageOperation[];
  attemptNumber: number;
  maxAttempts: number;
  createdAt: string;
}

export type ImageJobHandler = (
  message: ImageProcessingMessage,
) => Promise<void>;
