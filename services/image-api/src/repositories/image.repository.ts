import { Prisma } from '../../../../generated/prisma/client';
import { prisma } from '../config/database';
import { CreateImageJobInput } from '../types/image';

export const createImageJob = async (
  input: CreateImageJobInput,
) => {
  const maxAttempts = Number(
    process.env.MAX_PROCESSING_ATTEMPTS || 3,
  );

  return prisma.$transaction(async (tx) => {
    const job = await tx.imageJob.create({
      data: {
        originalFilename: input.originalFilename,
        originalImageKey: input.originalImageKey,
        operations: input.operations as Prisma.InputJsonArray,
        width: input.width,
        height: input.height,
        status: 'pending',
        maxAttempts,
      },
    });

    const payload = {
      jobId: job.id,
      imageKey: job.originalImageKey,
      operations: input.operations,
      attemptNumber: 1,
      maxAttempts,
      createdAt: job.createdAt.toISOString(),
    };

    await tx.outboxEvent.create({
      data: {
        eventType: 'image.process',
        aggregateId: job.id,
        payload,
      },
    });

    return job;
  });
};

export const findImageJobById = async (id: string) => {
  return prisma.imageJob.findUnique({
    where: {
      id,
    },
    include: {
      processedImage: true,
    },
  });
};

export const findImageJobWithAttempts = async (id: string) => {
  return prisma.imageJob.findUnique({
    where: {
      id,
    },
    include: {
      attempts: {
        orderBy: {
          attemptNumber: 'asc',
        },
      },
      processedImage: true,
    },
  });
};
