import { Draft } from "../../src/domain/models/Draft";
import { Template } from "../../src/domain/models/Template";
import { Asset, AssetJob } from "../../src/domain/models/Asset";

// Mock data store
let mockDrafts: Draft[] = [];
let mockTemplates: Template[] = [];
let mockAssets: Asset[] = [];
let mockAssetJobs: AssetJob[] = [];

// Reset mock data
export function resetMockData() {
  mockDrafts = [];
  mockTemplates = [];
  mockAssets = [];
  mockAssetJobs = [];
}

// Mock Draft Repository Implementation
export class MockDraftRepository {
  async create(draft: Omit<Draft, "id" | "createdAt" | "updatedAt">): Promise<Draft> {
    const newDraft: Draft = {
      id: `draft-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: draft.userId,
      spec: draft.spec,
      version: draft.version,
      createdAt: new Date(),
      updatedAt: new Date(),
      expiresAt: draft.expiresAt,
    };
    
    mockDrafts.push(newDraft);
    return newDraft;
  }

  async findById(id: string): Promise<Draft | null> {
    const draft = mockDrafts.find(d => d.id === id);
    return draft || null;
  }

  async findByUserId(userId: string): Promise<Draft[]> {
    return mockDrafts.filter(d => d.userId === userId);
  }

  async update(id: string, updates: Partial<Omit<Draft, "id" | "createdAt" | "userId">>): Promise<Draft> {
    const index = mockDrafts.findIndex(d => d.id === id);
    if (index === -1) {
      throw new Error("Draft not found");
    }

    const updatedDraft = {
      ...mockDrafts[index],
      ...updates,
      updatedAt: new Date(),
    };

    mockDrafts[index] = updatedDraft;
    return updatedDraft;
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = mockDrafts.length;
    mockDrafts = mockDrafts.filter(d => d.id !== id);
    return mockDrafts.length < initialLength;
  }

  async deleteExpired(): Promise<number> {
    const initialLength = mockDrafts.length;
    const now = new Date();
    mockDrafts = mockDrafts.filter(d => d.expiresAt > now);
    return initialLength - mockDrafts.length;
  }
}

// Mock Template Repository Implementation
export class MockTemplateRepository {
  async create(template: Omit<Template, "id" | "createdAt" | "updatedAt">): Promise<Template> {
    const newTemplate: Template = {
      id: `template-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ownerId: template.ownerId,
      metadata: template.metadata,
      content: template.content,
      version: template.version,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: template.tags,
    };
    
    mockTemplates.push(newTemplate);
    return newTemplate;
  }

  async findById(id: string): Promise<Template | null> {
    const template = mockTemplates.find(t => t.id === id);
    return template || null;
  }

  async findByOwnerId(ownerId: string): Promise<Template[]> {
    return mockTemplates.filter(t => t.ownerId === ownerId);
  }

  async update(id: string, updates: Partial<Omit<Template, "id" | "createdAt" | "ownerId">>): Promise<Template> {
    const index = mockTemplates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error("Template not found");
    }

    const updatedTemplate = {
      ...mockTemplates[index],
      ...updates,
      updatedAt: new Date(),
    };

    mockTemplates[index] = updatedTemplate;
    return updatedTemplate;
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = mockTemplates.length;
    mockTemplates = mockTemplates.filter(t => t.id !== id);
    return mockTemplates.length < initialLength;
  }
}

// Mock Asset Repository Implementation
export class MockAssetRepository {
  async create(asset: Omit<Asset, "id" | "createdAt">): Promise<Asset> {
    const newAsset: Asset = {
      id: `asset-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      storageRef: asset.storageRef,
      metadata: asset.metadata,
      licenseInfo: asset.licenseInfo,
      createdAt: new Date(),
    };
    
    mockAssets.push(newAsset);
    return newAsset;
  }

  async findById(id: string): Promise<Asset | null> {
    const asset = mockAssets.find(a => a.id === id);
    return asset || null;
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = mockAssets.length;
    mockAssets = mockAssets.filter(a => a.id !== id);
    return mockAssets.length < initialLength;
  }

  async createJob(job: Omit<AssetJob, "id" | "createdAt" | "status">): Promise<AssetJob> {
    const newJob: AssetJob = {
      id: `job-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      assetId: job.assetId,
      type: job.type,
      params: job.params,
      status: "pending",
      result: job.result,
      createdAt: new Date(),
      completedAt: job.completedAt,
    };
    
    mockAssetJobs.push(newJob);
    return newJob;
  }

  async findJobById(id: string): Promise<AssetJob | null> {
    const job = mockAssetJobs.find(j => j.id === id);
    return job || null;
  }

  async findPendingJobs(): Promise<AssetJob[]> {
    return mockAssetJobs.filter(j => j.status === "pending");
  }

  async updateJob(id: string, updates: Partial<Omit<AssetJob, "id" | "createdAt">>): Promise<AssetJob> {
    const index = mockAssetJobs.findIndex(j => j.id === id);
    if (index === -1) {
      throw new Error("Asset job not found");
    }

    const updatedJob = {
      ...mockAssetJobs[index],
      ...updates,
    };

    mockAssetJobs[index] = updatedJob;
    return updatedJob;
  }

  async deleteJob(id: string): Promise<boolean> {
    const initialLength = mockAssetJobs.length;
    mockAssetJobs = mockAssetJobs.filter(j => j.id !== id);
    return mockAssetJobs.length < initialLength;
  }
}