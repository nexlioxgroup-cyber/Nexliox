import Joi from 'joi';

// Event validation schemas
export const createEventSchema = Joi.object({
  title: Joi.string().required().max(255).trim().min(1).messages({
    'string.empty': 'Event title is required',
    'string.max': 'Event title must be less than or equal to 255 characters',
    'string.min': 'Event title must be at least 1 character long'
  }),
  description: Joi.string().optional().allow('').max(1000).messages({
    'string.max': 'Event description must be less than or equal to 1000 characters'
  }),
  isPaid: Joi.boolean().required().messages({
    'boolean.base': 'isPaid must be a boolean value'
  }),
  recurrenceSpec: Joi.string().optional().allow(null, '').max(500).messages({
    'string.max': 'Recurrence specification must be less than or equal to 500 characters'
  }),
  hostId: Joi.string().uuid().required().messages({
    'string.uuid': 'hostId must be a valid UUID',
    'string.empty': 'hostId is required'
  }),
  eventType: Joi.string().valid('public', 'private', 'community', 'surprise').required().messages({
    'any.only': 'eventType must be one of [public, private, community, surprise]',
    'string.empty': 'eventType is required'
  }),
  location: Joi.string().optional().allow(null, '').max(255).messages({
    'string.max': 'Location must be less than or equal to 255 characters'
  }),
  latitude: Joi.number().min(-90).max(90).optional().messages({
    'number.min': 'Latitude must be greater than or equal to -90',
    'number.max': 'Latitude must be less than or equal to 90'
  }),
  longitude: Joi.number().min(-180).max(180).optional().messages({
    'number.min': 'Longitude must be greater than or equal to -180',
    'number.max': 'Longitude must be less than or equal to 180'
  }),
  startTime: Joi.date().iso().required().messages({
    'date.format': 'startTime must be a valid ISO date format',
    'date.base': 'startTime must be a valid date',
    'any.required': 'startTime is required'
  }),
  endTime: Joi.date().iso().required().messages({
    'date.format': 'endTime must be a valid ISO date format',
    'date.base': 'endTime must be a valid date',
    'any.required': 'endTime is required'
  })
}).custom((value, helpers) => {
  if (new Date(value.startTime) >= new Date(value.endTime)) {
    return helpers.error('any.invalid', { message: 'endTime must be after startTime' });
  }
  return value;
}, 'Event time validation').messages({
  'any.invalid': '{{#message}}'
});

export const updateEventSchema = Joi.object({
  title: Joi.string().optional().max(255).trim().min(1).messages({
    'string.empty': 'Event title cannot be empty',
    'string.max': 'Event title must be less than or equal to 255 characters',
    'string.min': 'Event title must be at least 1 character long'
  }),
  description: Joi.string().optional().allow('').max(1000).messages({
    'string.max': 'Event description must be less than or equal to 1000 characters'
  }),
  isPaid: Joi.boolean().optional().messages({
    'boolean.base': 'isPaid must be a boolean value'
  }),
  recurrenceSpec: Joi.string().optional().allow(null, '').max(500).messages({
    'string.max': 'Recurrence specification must be less than or equal to 500 characters'
  }),
  hostId: Joi.string().uuid().optional().messages({
    'string.uuid': 'hostId must be a valid UUID'
  }),
  status: Joi.string().valid('draft', 'published', 'cancelled', 'completed').optional().messages({
    'any.only': 'status must be one of [draft, published, cancelled, completed]'
  }),
  eventType: Joi.string().valid('public', 'private', 'community', 'surprise').optional().messages({
    'any.only': 'eventType must be one of [public, private, community, surprise]'
  }),
  location: Joi.string().optional().allow(null, '').max(255).messages({
    'string.max': 'Location must be less than or equal to 255 characters'
  }),
  latitude: Joi.number().min(-90).max(90).optional().messages({
    'number.min': 'Latitude must be greater than or equal to -90',
    'number.max': 'Latitude must be less than or equal to 90'
  }),
  longitude: Joi.number().min(-180).max(180).optional().messages({
    'number.min': 'Longitude must be greater than or equal to -180',
    'number.max': 'Longitude must be less than or equal to 180'
  }),
  startTime: Joi.date().iso().optional().messages({
    'date.format': 'startTime must be a valid ISO date format',
    'date.base': 'startTime must be a valid date'
  }),
  endTime: Joi.date().iso().optional().messages({
    'date.format': 'endTime must be a valid ISO date format',
    'date.base': 'endTime must be a valid date'
  })
}).custom((value, helpers) => {
  if (value.startTime && value.endTime && new Date(value.startTime) >= new Date(value.endTime)) {
    return helpers.error('any.invalid', { message: 'endTime must be after startTime' });
  }
  return value;
}, 'Event time validation').messages({
  'any.invalid': '{{#message}}'
});

// RSVP validation schemas
export const createRSVPSchema = Joi.object({
  userId: Joi.string().uuid().required().messages({
    'string.uuid': 'userId must be a valid UUID',
    'string.empty': 'userId is required'
  }),
  expiresAt: Joi.date().iso().required().messages({
    'date.format': 'expiresAt must be a valid ISO date format',
    'date.base': 'expiresAt must be a valid date',
    'any.required': 'expiresAt is required'
  })
});

export const updateRSVPSchema = Joi.object({
  eventId: Joi.string().uuid().optional().messages({
    'string.uuid': 'eventId must be a valid UUID'
  }),
  userId: Joi.string().uuid().optional().messages({
    'string.uuid': 'userId must be a valid UUID'
  }),
  status: Joi.string().valid('pending', 'confirmed', 'cancelled').optional().messages({
    'any.only': 'status must be one of [pending, confirmed, cancelled]'
  }),
  expiresAt: Joi.date().iso().optional().messages({
    'date.format': 'expiresAt must be a valid ISO date format',
    'date.base': 'expiresAt must be a valid date'
  })
});

// Ticket validation schemas
export const createTicketSchema = Joi.object({
  ticketRef: Joi.string().required().trim().min(1).max(255).messages({
    'string.empty': 'ticketRef is required',
    'string.min': 'ticketRef must be at least 1 character long',
    'string.max': 'ticketRef must be less than or equal to 255 characters'
  }),
  ownerId: Joi.string().uuid().required().messages({
    'string.uuid': 'ownerId must be a valid UUID',
    'string.empty': 'ownerId is required'
  }),
  price: Joi.number().positive().required().messages({
    'number.positive': 'price must be a positive number',
    'number.base': 'price must be a number',
    'any.required': 'price is required'
  }),
  currency: Joi.string().length(3).required().uppercase().messages({
    'string.length': 'currency must be exactly 3 characters long',
    'string.empty': 'currency is required',
    'string.base': 'currency must be a string'
  })
});

export const updateTicketSchema = Joi.object({
  eventId: Joi.string().uuid().optional().messages({
    'string.uuid': 'eventId must be a valid UUID'
  }),
  ticketRef: Joi.string().optional().trim().min(1).max(255).messages({
    'string.empty': 'ticketRef cannot be empty',
    'string.min': 'ticketRef must be at least 1 character long',
    'string.max': 'ticketRef must be less than or equal to 255 characters'
  }),
  status: Joi.string().valid('pending', 'paid', 'refunded', 'cancelled').optional().messages({
    'any.only': 'status must be one of [pending, paid, refunded, cancelled]'
  }),
  ownerId: Joi.string().uuid().optional().messages({
    'string.uuid': 'ownerId must be a valid UUID'
  }),
  price: Joi.number().positive().optional().messages({
    'number.positive': 'price must be a positive number',
    'number.base': 'price must be a number'
  }),
  currency: Joi.string().length(3).optional().uppercase().messages({
    'string.length': 'currency must be exactly 3 characters long',
    'string.base': 'currency must be a string'
  })
});

// Scheduled Job validation schemas
export const createScheduledJobSchema = Joi.object({
  spec: Joi.object().required().min(1).messages({
    'object.min': 'spec must be a non-empty object',
    'any.required': 'spec is required'
  }),
  idempotencyToken: Joi.string().required().trim().min(1).max(255).messages({
    'string.empty': 'idempotencyToken is required',
    'string.min': 'idempotencyToken must be at least 1 character long',
    'string.max': 'idempotencyToken must be less than or equal to 255 characters'
  }),
  scheduledAt: Joi.date().iso().required().messages({
    'date.format': 'scheduledAt must be a valid ISO date format',
    'date.base': 'scheduledAt must be a valid date',
    'any.required': 'scheduledAt is required'
  })
});

export const updateScheduledJobSchema = Joi.object({
  spec: Joi.object().optional().min(1).messages({
    'object.min': 'spec must be a non-empty object'
  }),
  idempotencyToken: Joi.string().optional().trim().min(1).max(255).messages({
    'string.empty': 'idempotencyToken cannot be empty',
    'string.min': 'idempotencyToken must be at least 1 character long',
    'string.max': 'idempotencyToken must be less than or equal to 255 characters'
  }),
  status: Joi.string().valid('pending', 'running', 'completed', 'failed', 'cancelled').optional().messages({
    'any.only': 'status must be one of [pending, running, completed, failed, cancelled]'
  }),
  result: Joi.object().optional().allow(null).messages({
    'object.base': 'result must be an object or null'
  }),
  scheduledAt: Joi.date().iso().optional().messages({
    'date.format': 'scheduledAt must be a valid ISO date format',
    'date.base': 'scheduledAt must be a valid date'
  }),
  executedAt: Joi.date().iso().optional().allow(null).messages({
    'date.format': 'executedAt must be a valid ISO date format',
    'date.base': 'executedAt must be a valid date'
  })
});