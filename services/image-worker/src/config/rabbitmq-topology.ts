import type { ConfirmChannel } from 'amqplib';

export const setupRabbitMQTopology = async (
  channel: ConfirmChannel,
): Promise<void> => {
  const exchange = process.env.RABBITMQ_EXCHANGE!;
  const queue = process.env.RABBITMQ_QUEUE!;
  const routingKey = process.env.RABBITMQ_ROUTING_KEY!;

  const retryExchange = process.env.RABBITMQ_RETRY_EXCHANGE!;
  const retryQueue = process.env.RABBITMQ_RETRY_QUEUE!;
  const retryRoutingKey = process.env.RABBITMQ_RETRY_ROUTING_KEY!;

  const dlqExchange = process.env.RABBITMQ_DLQ_EXCHANGE!;
  const dlqQueue = process.env.RABBITMQ_DLQ_QUEUE!;
  const dlqRoutingKey = process.env.RABBITMQ_DLQ_ROUTING_KEY!;

  const retryDelay = Number(
    process.env.RABBITMQ_RETRY_DELAY || 60000,
  );

  await channel.assertExchange(exchange, 'direct', {
    durable: true,
  });

  await channel.assertExchange(retryExchange, 'direct', {
    durable: true,
  });

  await channel.assertExchange(dlqExchange, 'direct', {
    durable: true,
  });

  await channel.assertQueue(queue, {
    durable: true,
  });

  await channel.bindQueue(queue, exchange, routingKey);

  await channel.assertQueue(retryQueue, {
    durable: true,
    arguments: {
      'x-message-ttl': retryDelay,
      'x-dead-letter-exchange': exchange,
      'x-dead-letter-routing-key': routingKey,
    },
  });

  await channel.bindQueue(
    retryQueue,
    retryExchange,
    retryRoutingKey,
  );

  await channel.assertQueue(dlqQueue, {
    durable: true,
  });

  await channel.bindQueue(
    dlqQueue,
    dlqExchange,
    dlqRoutingKey,
  );

  console.log('Worker RabbitMQ topology initialized.');
};
