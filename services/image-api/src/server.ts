import 'dotenv/config';
import app from './app';
import { db } from './config/database';
import { minioClient, IMAGE_BUCKET } from './config/storage';
import { HeadBucketCommand } from '@aws-sdk/client-s3';

const PORT = Number(process.env.IMAGE_API_PORT) || 3001;

const startServer = async () => {
  try {
    // Verify PostgreSQL connectivity
    await db.query('SELECT 1');

    console.log('PostgreSQL connected successfully.');

    // Verify MinIO bucket
    await minioClient.send(
      new HeadBucketCommand({
        Bucket: IMAGE_BUCKET,
      }),
    );

    console.log('MinIO connected successfully.');

    const server = app.listen(PORT, () => {
      console.log(`Image API running on port ${PORT}`);
    });

    const shutdown = (signal: string) => {
      console.log(`${signal} received. Shutting down Image API...`);

      server.close(async () => {
        try {
          await db.end();
          minioClient.destroy();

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

    await db.end().catch(() => undefined);
    minioClient.destroy();

    process.exit(1);
  }
};

void startServer();
