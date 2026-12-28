const indicators = {
  type: 'object',
  additionalProperties: {
    type: 'object',
    required: ['status'],
    properties: {
      status: {
        type: 'string',
        example: 'up',
      },
    },
  },
};

export const healthSchema = {
  type: 'object' as const,
  properties: {
    status: {
      type: 'string',
      example: 'ok',
    },
    info: indicators,
    error: indicators,
    details: indicators,
  },
};
