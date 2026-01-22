import { Template } from '../models';

export interface TemplateRepository {
  create(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template>;
  findById(id: string): Promise<Template | null>;
  findByOwnerId(ownerId: string): Promise<Template[]>;
  findPublic(): Promise<Template[]>;
  findByCategory(category: string): Promise<Template[]>;
  findByTag(tag: string): Promise<Template[]>;
  searchByName(name: string): Promise<Template[]>;
  findTopRated(limit?: number): Promise<Template[]>;
  update(template: Template): Promise<Template>;
  delete(id: string): Promise<void>;
  incrementUsage(id: string): Promise<Template>;
  updateRating(templateId: string, rating: number): Promise<Template>;
}