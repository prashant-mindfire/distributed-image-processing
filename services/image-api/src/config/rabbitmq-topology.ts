import type { ConfirmChannel } from 'amqplib';

const config = {
  exchange: process.env.RABBITMQ_EXCHANGE!,
  queue: process.env.RABBITMQ_QUEUE!,
  routingKey: process.env.RABBITMQ_ROUTING_KEY!,

  retryExchange: process.env.RABBITMQ_RETRY_EXCHANGE!,
  retryQueue: process.env.RABBITMQ_RETRY_QUEUE!,
  retryRoutingKey: process.env.RABBITMQ_RETRY_ROUTING_KEY!,

  dlqExchange: process.env.RABBITMQ_DLQ_EXCHANGE!,
  dlqQueue: process.env.RABBITMQ_DLQ_QUEUE!,
  dlqRoutingKey: process.env.RABBITMQ_DLQ_ROUTING_KEY!,
};

export const setupRabbitMQTopology = async (
  channel: ConfirmChannel,
): Promise<void> => {
  const retryDelay = Number(
    process.env.RABBITMQ_RETRY_DELAY || 60000,
  );

  // Main exchange
  await channel.assertExchange(
    config.exchange,
    'direct',
    { durable: true },
  );

  // Retry exchange
  await channel.assertExchange(
    config.retryExchange,
    'direct',
    { durable: true },
  );

  // Dead-letter exchange
  await channel.assertExchange(
    config.dlqExchange,
    'direct',
    { durable: true },
  );

  // Main queue
  await channel.assertQueue(config.queue, {
    durable: true,
  });

  await channel.bindQueue(
    config.queue,
    config.exchange,
    config.routingKey,
  );

  // Retry queue: messages expire and return to the main exchange
  await channel.assertQueue(config.retryQueue, {
    durable: true,
    arguments: {
      'x-message-ttl': retryDelay,
      'x-dead-letter-exchange': config.exchange,
      'x-dead-letter-routing-key': config.routingKey,
    },
  });

  await channel.bindQueue(
    config.retryQueue,
    config.retryExchange,
    config.retryRoutingKey,
  );

  // Dead-letter queue
  await channel.assertQueue(config.dlqQueue, {
    durable: true,
  });

  await channel.bindQueue(
    config.dlqQueue,
    config.dlqExchange,
    config.dlqRoutingKey,
  );

  console.log('RabbitMQ exchanges and queues initialized.');
};
