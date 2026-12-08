export type ImageJobStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

export type ImageOperationType =
  | 'resize'
  | 'grayscale'
  | 'blur'
  | 'edge'
  | 'brightness'
  | 'contrast';

export interface ImageOperation {
  type: ImageOperationType;
  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  sigma?: number;
  value?: number;
}

export interface CreateImageJobInput {
  originalFilename: string;
  originalImageKey: string;
  operations: ImageOperation[];
  width: number;
  height: number;
}

export interface ImageJob {
  id: string;
  original_filename: string;
  original_image_key: string;
  status: ImageJobStatus;
  operations: ImageOperation[];
  width: number | null;
  height: number | null;
  max_attempts: number;
  attempts_count: number;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
  started_at: Date | null;
  completed_at: Date | null;
}

export interface ProcessedImage {
  id: string;
  job_id: string;
  output_image_key: string;
  format: string;
  width: number;
  height: number;
  file_size: string;
  created_at: Date;
}
