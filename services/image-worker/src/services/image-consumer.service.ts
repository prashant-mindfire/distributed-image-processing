import type {
  ConfirmChannel,
  ConsumeMessage,
} from 'amqplib';
import {
  getRabbitMQChannel,
} from '../config/rabbitmq';
import { prisma } from '../config/database';
import { ImageJobHandler, ImageProcessingMessage } from '../types/queue';

const publishWithConfirmation = async (
  channel: ConfirmChannel,
  exchange: string,
  routingKey: string,
  message: ImageProcessingMessage,
): Promise<void> => {
  const payload = Buffer.from(JSON.stringify(message));

  await new Promise<void>((resolve, reject) => {
    channel.publish(
      exchange,
      routingKey,
      payload,
      {
        persistent: true,
        contentType: 'application/json',
        messageId: message.jobId,
        timestamp: Date.now(),
        type: 'image.process',
      },
      (error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      },
    );
  });
};

const parseMessage = (
  message: ConsumeMessage,
): ImageProcessingMessage => {
  const parsed = JSON.parse(
    message.content.toString(),
  ) as ImageProcessingMessage;

  if (
    !parsed.jobId ||
    !parsed.imageKey ||
    !Array.isArray(parsed.operations) ||
    !Number.isInteger(parsed.attemptNumber) ||
    !Number.isInteger(parsed.maxAttempts) ||
    parsed.attemptNumber < 1 ||
    parsed.maxAttempts < 1 ||
    parsed.attemptNumber > parsed.maxAttempts
  ) {
    throw new Error('Invalid image processing message.');
  }

  return parsed;
};

const sendToDeadLetterQueue = async (
  channel: ConfirmChannel,
  message: ImageProcessingMessage,
  reason: string,
): Promise<void> => {
  const dlqMessage = {
    ...message,
    failureReason: reason,
    failedAt: new Date().toISOString(),
  };

  await publishWithConfirmation(
    channel,
    process.env.RABBITMQ_DLQ_EXCHANGE!,
    process.env.RABBITMQ_DLQ_ROUTING_KEY!,
    dlqMessage,
  );
};

const handleFailure = async (
  channel: ConfirmChannel,
  originalMessage: ConsumeMessage,
  message: ImageProcessingMessage,
  error: unknown,
): Promise<void> => {
  const errorMessage =
    error instanceof Error
      ? error.message
      : 'Unknown image processing error';

  if (message.attemptNumber < message.maxAttempts) {
    const retryMessage: ImageProcessingMessage = {
      ...message,
      attemptNumber: message.attemptNumber + 1,
    };

    await publishWithConfirmation(
      channel,
      process.env.RABBITMQ_RETRY_EXCHANGE!,
      process.env.RABBITMQ_RETRY_ROUTING_KEY!,
      retryMessage,
    );

    // ACK only after RabbitMQ confirms the retry publication.
    channel.ack(originalMessage);

    console.warn(
      `Job ${message.jobId} scheduled for attempt ${retryMessage.attemptNumber}.`,
    );

    return;
  }

  await sendToDeadLetterQueue(
    channel,
    message,
    errorMessage,
  );

  // Mark the job as permanently failed.
  await prisma.imageJob.updateMany({
    where: {
      id: message.jobId,
      status: {
        not: 'completed',
      },
    },
    data: {
      status: 'failed',
      errorMessage,
      completedAt: new Date(),
    },
  });

  channel.ack(originalMessage);

  console.error(
    `Job ${message.jobId} moved to the dead-letter queue.`,
  );
};

export const startImageConsumer = async (
  handler: ImageJobHandler,
): Promise<void> => {
  const channel = getRabbitMQChannel();

  const queue = process.env.RABBITMQ_QUEUE!;

  const prefetchCount = Number(
    process.env.WORKER_PREFETCH_COUNT || 2,
  );

  const concurrency = Number(
    process.env.WORKER_CONCURRENCY || 2,
  );

  if (
    !Number.isInteger(prefetchCount) ||
    prefetchCount < 1 ||
    !Number.isInteger(concurrency) ||
    concurrency < 1 ||
    concurrency > prefetchCount
  ) {
    throw new Error(
      'Invalid worker concurrency or prefetch configuration.',
    );
  }

  // Limit the number of unacknowledged messages.
  await channel.prefetch(prefetchCount);

  let activeJobs = 0;

  await channel.consume(
    queue,
    async (rawMessage) => {
      if (!rawMessage) return;

      activeJobs++;

      let message: ImageProcessingMessage | undefined;

      try {
        message = parseMessage(rawMessage);

        console.log(
          `Received job ${message.jobId}, attempt ${message.attemptNumber}. Active jobs: ${activeJobs}`,
        );

        await handler(message);

        channel.ack(rawMessage);

        console.log(
          `Job ${message.jobId} processed successfully.`,
        );
      } catch (error) {
        console.error('Image job processing failed:', error);

        try {
          if (message) {
            await handleFailure(
              channel,
              rawMessage,
              message,
              error,
            );
          } else {
            // Malformed message: preserve it for investigation.
            await sendToDeadLetterQueue(
              channel,
              {
                jobId: '00000000-0000-4000-8000-000000000000',
                imageKey: '',
                operations: [],
                attemptNumber: 1,
                maxAttempts: 1,
                createdAt: new Date().toISOString(),
              },
              'Malformed message: ' +
                (error instanceof Error
                  ? error.message
                  : 'Unknown error'),
            );

            channel.ack(rawMessage);
          }
        } catch (retryError) {
          console.error(
            'Failed to route message to retry/DLQ:',
            retryError,
          );

          // Do not lose the original message if publishing failed.
          channel.nack(rawMessage, false, true);
        }
      } finally {
        activeJobs--;
      }
    },
    {
      noAck: false,
    },
  );

  console.log(
    `Worker consumer started. Prefetch: ${prefetchCount}, concurrency limit: ${concurrency}.`,
  );
};
