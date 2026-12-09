import { HeadBucketCommand } from '@aws-sdk/client-s3';
import app from './app';
import { prisma } from './config/database';
import {
  IMAGE_BUCKET,
  rustfsClient,
} from './config/storage';
import {
  connectRabbitMQ,
  closeRabbitMQ,
} from './config/rabbitmq';
import {
  setupRabbitMQTopology,
} from './config/rabbitmq-topology';
import {
  startOutboxPublisher,
  stopOutboxPublisher,
} from './services/outbox.service';

const PORT = Number(process.env.IMAGE_API_PORT || 3001);

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log('PostgreSQL connected successfully.');

    await rustfsClient.send(
      new HeadBucketCommand({
        Bucket: IMAGE_BUCKET,
      }),
    );

    console.log('RustFS connected successfully.');

    const channel = await connectRabbitMQ();

    await setupRabbitMQTopology(channel);

    console.log('RabbitMQ initialized successfully.');

    startOutboxPublisher();

    const server = app.listen(PORT, () => {
      console.log(`Image API running on port ${PORT}`);
    });

    let isShuttingDown = false;

    const shutdown = (signal: string) => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down Image API...`);

      stopOutboxPublisher();

      server.close(async () => {
        try {
          await closeRabbitMQ();
          await prisma.$disconnect();

          rustfsClient.destroy();

          console.log('Image API shut down successfully.');
          process.exit(0);
        } catch (error) {
          console.error('Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start Image API:', error);

    stopOutboxPublisher();

    await closeRabbitMQ().catch(() => undefined);
    await prisma.$disconnect().catch(() => undefined);

    rustfsClient.destroy();

    process.exit(1);
  }
};

startServer();
