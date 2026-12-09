import amqp, {
  type ConfirmChannel,
  type Connection,
} from 'amqplib';

let connection: Connection | null = null;
let channel: ConfirmChannel | null = null;

export const connectRabbitMQ = async (): Promise<ConfirmChannel> => {
  if (channel) {
    return channel;
  }

  connection = await amqp.connect(
    process.env.RABBITMQ_URL!,
  );

  channel = await connection.createConfirmChannel();

  console.log('RabbitMQ connected successfully.');

  connection.on('error', (error) => {
    console.error('RabbitMQ connection error:', error);
  });

  connection.on('close', () => {
    console.error('RabbitMQ connection closed.');
    connection = null;
    channel = null;
  });

  return channel;
};

export const getRabbitMQChannel = (): ConfirmChannel => {
  if (!channel) {
    throw new Error('RabbitMQ channel is not initialized.');
  }

  return channel;
};

export const closeRabbitMQ = async (): Promise<void> => {
  const currentChannel = channel;
  const currentConnection = connection;

  channel = null;
  connection = null;

  if (currentChannel) {
    await currentChannel.close().catch(() => undefined);
  }

  if (currentConnection) {
    await currentConnection.close().catch(() => undefined);
  }
};
