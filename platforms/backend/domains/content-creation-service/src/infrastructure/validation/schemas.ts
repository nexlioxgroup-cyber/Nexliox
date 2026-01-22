import { z } from "zod";

// Draft validation schemas
export const createDraftSchema = {
  body: z.object({
    userId: z.string().uuid(),
    spec: z.record(z.any()),
  }),
};

export const updateDraftSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    spec: z.record(z.any()).optional(),
    version: z.number().int().positive().optional(),
  }),
};

export const getDraftSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const getUserDraftsSchema = {
  params: z.object({
    userId: z.string().uuid(),
  }),
};

export const deleteDraftSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const cleanupExpiredDraftsSchema = {
  // No parameters required for this operation
};

// Template validation schemas
export const createTemplateSchema = {
  body: z.object({
    ownerId: z.string().uuid(),
    metadata: z.record(z.any()).optional(),
  }),
};

export const updateTemplateSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    public: z.boolean().optional(),
    metadata: z.record(z.any()).optional(),
  }),
};

export const getTemplateSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const getUserTemplatesSchema = {
  params: z.object({
    ownerId: z.string().uuid(),
  }),
};

export const deleteTemplateSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const incrementTemplateUsageSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

// Asset validation schemas
export const createAssetSchema = {
  body: z.object({
    storageRef: z.string(),
    metadata: z.record(z.any()).optional(),
    licenseInfo: z.record(z.any()).optional(),
  }),
};

export const updateAssetSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    metadata: z.record(z.any()).optional(),
    licenseInfo: z.record(z.any()).optional(),
  }),
};

export const getAssetSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const deleteAssetSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

// Asset job validation schemas
export const createAssetJobSchema = {
  body: z.object({
    jobType: z.string(),
  }),
};

export const updateAssetJobSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    status: z.enum(["pending", "processing", "completed", "failed"]).optional(),
    workerId: z.string().optional(),
  }),
};

export const getAssetJobSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};

export const deleteAssetJobSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};
