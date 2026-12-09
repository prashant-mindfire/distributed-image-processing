import { prisma } from './config/database';

import {
  connectRabbitMQ,
  closeRabbitMQ,
} from './config/rabbitmq';

import {
  setupRabbitMQTopology,
} from './config/rabbitmq-topology';

import {
  startImageConsumer,
} from './services/image-consumer.service';
import { ImageJobHandler } from './types/queue';


let initialized = false;

export const initializeWorker = async () => {
  await prisma.$connect();

  console.log('Worker PostgreSQL connected.');

  const channel = await connectRabbitMQ();

  await setupRabbitMQTopology(channel);

  initialized = true;

  console.log('Worker infrastructure initialized.');
};

export const startWorker = async (
  handler: ImageJobHandler,
) => {
  if (!initialized) {
    await initializeWorker();
  }

  await startImageConsumer(handler);

  console.log('Image Worker consumer started.');
};

const shutdown = async (signal: string) => {
  console.log(`${signal} received. Shutting down worker...`);

  try {
    await closeRabbitMQ();
    await prisma.$disconnect();

    console.log('Image Worker shut down successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Worker shutdown failed:', error);
    process.exit(1);
  }
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

// TODO: initialize infrastructure only.
// TODO: replace this with startWorker(processImageJob).
initializeWorker().catch(async (error) => {
  console.error('Failed to initialize Image Worker:', error);

  await closeRabbitMQ().catch(() => undefined);
  await prisma.$disconnect().catch(() => undefined);

  process.exit(1);
});
