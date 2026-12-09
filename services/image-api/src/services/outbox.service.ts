import { prisma } from '../config/database';
import { ImageProcessingMessage } from '../types/queue';
import { publishImageJob } from './rabbitmq-publisher.service';

let isPublishing = false;
let publisherTimer: NodeJS.Timeout | null = null;

export const publishPendingOutboxEvents = async () => {
  if (isPublishing) return;

  isPublishing = true;

  try {
    const events = await prisma.outboxEvent.findMany({
      where: {
        publishedAt: null,
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: 20,
    });

    for (const event of events) {
      try {
        const message =
          event.payload as unknown as ImageProcessingMessage;

        await publishImageJob(message);

        await prisma.outboxEvent.update({
          where: {
            id: event.id,
          },
          data: {
            publishedAt: new Date(),
          },
        });

        console.log(
          `Published image job: ${message.jobId}`,
        );
      } catch (error) {
        await prisma.outboxEvent.update({
          where: {
            id: event.id,
          },
          data: {
            attempts: {
              increment: 1,
            },
          },
        });

        console.error(
          `Failed to publish outbox event ${event.id}:`,
          error,
        );

        // Stop this batch if RabbitMQ is unavailable.
        break;
      }
    }
  } finally {
    isPublishing = false;
  }
};

export const startOutboxPublisher = () => {
  if (publisherTimer) return;

  // Publish existing events immediately.
  void publishPendingOutboxEvents();

  publisherTimer = setInterval(() => {
    void publishPendingOutboxEvents();
  }, 5000);
};

export const stopOutboxPublisher = () => {
  if (publisherTimer) {
    clearInterval(publisherTimer);
    publisherTimer = null;
  }
};
