import {
  ImageOperation,
  ImageOperationType,
} from '../types/image';

const SUPPORTED_OPERATIONS: ImageOperationType[] = [
  'resize',
  'grayscale',
  'blur',
  'edge',
  'brightness',
  'contrast',
];

export const validateOperations = (
  operations: unknown,
): ImageOperation[] => {
  if (!Array.isArray(operations)) {
    throw new Error('Operations must be an array.');
  }

  if (operations.length > 10) {
    throw new Error('Maximum 10 operations are allowed.');
  }

  for (const operation of operations) {
    if (!operation || typeof operation !== 'object') {
      throw new Error('Each operation must be an object.');
    }

    const item = operation as Record<string, unknown>;

    if (!SUPPORTED_OPERATIONS.includes(item.type as ImageOperationType)) {
      throw new Error(`Unsupported operation: ${String(item.type)}`);
    }

    switch (item.type) {
      case 'resize':
        if (
          !Number.isInteger(item.width) ||
          !Number.isInteger(item.height) ||
          Number(item.width) < 1 ||
          Number(item.height) < 1 ||
          Number(item.width) > 4000 ||
          Number(item.height) > 4000
        ) {
          throw new Error(
            'Resize width and height must be integers between 1 and 4000.',
          );
        }

        if (
          item.fit !== undefined &&
          !['cover', 'contain', 'fill', 'inside', 'outside'].includes(
            String(item.fit),
          )
        ) {
          throw new Error('Invalid resize fit option.');
        }
        break;

      case 'blur':
        if (
          item.sigma !== undefined &&
          (typeof item.sigma !== 'number' ||
            !Number.isFinite(item.sigma) ||
            item.sigma < 0.3 ||
            item.sigma > 1000)
        ) {
          throw new Error('Blur sigma must be between 0.3 and 1000.');
        }
        break;

      case 'brightness':
        if (
          typeof item.value !== 'number' ||
          !Number.isFinite(item.value) ||
          item.value < 0 ||
          item.value > 3
        ) {
          throw new Error('Brightness value must be between 0 and 3.');
        }
        break;

      case 'contrast':
        if (
          typeof item.value !== 'number' ||
          !Number.isFinite(item.value) ||
          item.value < 0 ||
          item.value > 3
        ) {
          throw new Error('Contrast value must be between 0 and 3.');
        }
        break;
    }
  }

  return operations as ImageOperation[];
};
