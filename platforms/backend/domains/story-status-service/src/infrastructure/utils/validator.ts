import Joi from 'joi';
import { ValidationError } from '../../application/errors/CustomError';

// Validation schemas
export const uploadInitSchema = Joi.object({
  type: Joi.string().valid('image', 'video').required(),
  size: Joi.number().integer().positive().required(),
  mimeType: Joi.string().optional()
});

export const uploadCompleteSchema = Joi.object({
  storyId: Joi.string().uuid().required(),
  mediaRefs: Joi.array().items(Joi.string()).min(1).required(),
  type: Joi.string().valid('image', 'video').required(),
  interactiveElements: Joi.array().items(Joi.object({
    id: Joi.string().required(),
    type: Joi.string().valid('poll', 'sticker', 'reaction').required(),
    position: Joi.object({
      x: Joi.number().required(),
      y: Joi.number().required()
    }).required(),
    data: Joi.object().optional()
  })).optional()
});

export const interactSchema = Joi.object({
  type: Joi.string().valid('view', 'like', 'poll_vote', 'sticker').required(),
  data: Joi.object().optional()
});

export const createDraftSchema = Joi.object({
  spec: Joi.object().required()
});

export const updateDraftSchema = Joi.object({
  spec: Joi.object().required()
});

export const renderPreviewSchema = Joi.object({
  spec: Joi.object().required()
});

export const assetUploadInitSchema = Joi.object({
  type: Joi.string().required(),
  size: Joi.number().integer().positive().required(),
  mimeType: Joi.string().optional()
});

export const assetUploadCompleteSchema = Joi.object({
  assetId: Joi.string().required(),
  storageRef: Joi.string().required()
});

// Validation function
export function validateSchema(schema: Joi.ObjectSchema, data: any): any {
  const { error, value } = schema.validate(data, { abortEarly: false });
  
  if (error) {
    const details = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    throw new ValidationError('Validation failed', { details });
  }
  
  return value;
}