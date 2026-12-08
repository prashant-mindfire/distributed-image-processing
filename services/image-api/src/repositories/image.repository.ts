import { db } from '../config/database';
import {
  CreateImageJobInput,
  ImageJob,
  ProcessedImage,
} from '../types/image';

interface CreateJobParams extends CreateImageJobInput {
  id: string;
}

export const createImageJob = async (
  input: CreateJobParams,
): Promise<ImageJob> => {
  const query = `
    INSERT INTO image_jobs (
      id,
      original_filename,
      original_image_key,
      status,
      operations,
      width,
      height
    )
    VALUES ($1, $2, $3, 'pending', $4, $5, $6)
    RETURNING *;
  `;

  const values = [
    input.id,
    input.originalFilename,
    input.originalImageKey,
    JSON.stringify(input.operations),
    input.width,
    input.height,
  ];

  const result = await db.query<ImageJob>(query, values);

  return result.rows[0];
};

export const findImageJobById = async (id: string) => {
  const jobResult = await db.query<ImageJob>(
    `SELECT * FROM image_jobs WHERE id = $1`,
    [id],
  );

  if (jobResult.rowCount === 0) {
    return null;
  }

  const processedResult = await db.query<ProcessedImage>(
    `SELECT * FROM processed_images WHERE job_id = $1`,
    [id],
  );

  return {
    job: jobResult.rows[0],
    processedImage: processedResult.rows[0] ?? null,
  };
};
