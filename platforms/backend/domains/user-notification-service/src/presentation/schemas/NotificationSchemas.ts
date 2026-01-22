import { Schema } from 'joi';
import * as Joi from 'joi';
import { NotificationType, NotificationStatus } from '../../domain/models/Notification';

/**
 * Comprehensive validation schemas for all notification API endpoints
 * Using Joi for input validation
 */

// ============ Basic Type Schemas ============

export const UUIDSchema = Joi.string().uuid({ version: ['uuidv4', 'uuidv7'] }).required();
export const UserIdSchema = Joi.string().min(1).max(255).required();
export const EmailSchema = Joi.string().email().required();

// ============ Notification Schemas ============

export const SendNotificationSchema = Joi.object({
  userId: UserIdSchema,
  type: Joi.string()
    .valid(...Object.values(NotificationType))
    .required()
    .messages({
      'any.only': `type must be one of: ${Object.values(NotificationType).join(', ')}`
    }),
  title: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.max': 'Title must not exceed 255 characters'
    }),
  content: Joi.string()
    .min(1)
    .max(5000)
    .required()
    .messages({
      'string.empty': 'Content is required',
      'string.max': 'Content must not exceed 5000 characters'
    }),
  priority: Joi.number()
    .integer()
    .min(0)
    .max(10)
    .optional()
    .default(0),
  scheduledAt: Joi.date()
    .iso()
    .min('now')
    .optional()
    .messages({
      'date.min': 'scheduledAt must be in the future'
    }),
  deviceId: Joi.string()
    .min(1)
    .max(255)
    .optional(),
  deviceType: Joi.string()
    .valid('ios', 'android', 'web')
    .optional(),
  metadata: Joi.object()
    .optional()
    .unknown(true)
    .max(50) // Limit number of metadata fields
}).required();

export const UpdateNotificationPreferencesSchema = Joi.object({
  pushEnabled: Joi.boolean().optional(),
  emailEnabled: Joi.boolean().optional(),
  smsEnabled: Joi.boolean().optional(),
  categories: Joi.array()
    .items(Joi.string().min(1).max(50))
    .optional(),
  dndWindows: Joi.array()
    .items(
      Joi.object({
        startTime: Joi.string().regex(/^\d{2}:\d{2}$/).required(),
        endTime: Joi.string().regex(/^\d{2}:\d{2}$/).required(),
        days: Joi.array()
          .items(Joi.string().valid('MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'))
          .optional()
      })
    )
    .optional(),
  unsubscribeAll: Joi.boolean().optional()
}).min(1).required();

export const CreateTemplateSchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Template name is required'
    }),
  type: Joi.string()
    .valid('email', 'push', 'sms')
    .required(),
  subject: Joi.string()
    .max(255)
    .optional(),
  content: Joi.string()
    .min(1)
    .max(5000)
    .required()
    .messages({
      'string.empty': 'Template content is required'
    }),
  variables: Joi.array()
    .items(Joi.string().min(1).max(50))
    .optional(),
  metadata: Joi.object()
    .optional()
    .unknown(true)
}).required();

export const SendTemplatedNotificationSchema = Joi.object({
  templateId: UUIDSchema,
  variables: Joi.object()
    .required()
    .unknown(true),
  userId: UserIdSchema.optional(),
  deviceId: Joi.string()
    .min(1)
    .max(255)
    .optional(),
  deviceType: Joi.string()
    .valid('ios', 'android', 'web')
    .optional()
}).required();

export const ProcessDSRSchema = Joi.object({
  type: Joi.string()
    .valid('export', 'delete', 'correct')
    .required(),
  reason: Joi.string()
    .min(1)
    .max(1000)
    .optional(),
  corrections: Joi.when('type', {
    is: 'correct',
    then: Joi.object({
      preferences: UpdateNotificationPreferencesSchema.optional(),
      notifications: Joi.array()
        .items(UUIDSchema)
        .optional()
    }).required(),
    otherwise: Joi.forbidden()
  })
}).required();

// ============ Query Parameter Schemas ============

export const PaginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .default(20),
  sortBy: Joi.string()
    .valid('createdAt', 'updatedAt', 'status')
    .optional()
    .default('createdAt'),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .default('desc')
});

export const GetNotificationsQuerySchema = Joi.object({
  ...PaginationSchema.describe().keys,
  userId: UserIdSchema.optional(),
  status: Joi.string()
    .valid(...Object.values(NotificationStatus))
    .optional(),
  type: Joi.string()
    .valid(...Object.values(NotificationType))
    .optional(),
  deviceId: Joi.string()
    .min(1)
    .max(255)
    .optional(),
  from: Joi.date()
    .iso()
    .optional(),
  to: Joi.date()
    .iso()
    .min(Joi.ref('from'))
    .optional()
});

// ============ Validation Helper ============

/**
 * Validate request data against a schema
 */
export function validateRequest(data: unknown, schema: Schema): { error?: any; value: any } {
  return schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });
}

/**
 * Get validation error messages
 */
export function getValidationErrors(error: any): string[] {
  if (!error.details) {
    return [error.message || 'Validation failed'];
  }
  return error.details.map((detail: any) => {
    return `${detail.path.join('.')}: ${detail.message}`;
  });
}
