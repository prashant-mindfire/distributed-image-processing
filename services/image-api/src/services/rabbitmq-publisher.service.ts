import type { ConfirmChannel } from 'amqplib';
import { getRabbitMQChannel } from '../config/rabbitmq';
import { ImageProcessingMessage } from '../types/queue';

export const publishImageJob = async (
  message: ImageProcessingMessage,
): Promise<void> => {
  const channel: ConfirmChannel = getRabbitMQChannel();

  const exchange = process.env.RABBITMQ_EXCHANGE!;
  const routingKey = process.env.RABBITMQ_ROUTING_KEY!;

  const payload = Buffer.from(
    JSON.stringify(message),
  );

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
        headers: {
          attemptNumber: message.attemptNumber,
          maxAttempts: message.maxAttempts,
        },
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
