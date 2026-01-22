import { Template } from '../../domain/models';

export interface TemplateService {
  createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template>;
  getTemplateById(id: string): Promise<Template | null>;
  getTemplatesByOwnerId(ownerId: string): Promise<Template[]>;
  getPublicTemplates(): Promise<Template[]>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  getTemplatesByTag(tag: string): Promise<Template[]>;
  searchTemplatesByName(name: string): Promise<Template[]>;
  getTopRatedTemplates(limit?: number): Promise<Template[]>;
  updateTemplate(template: Template): Promise<Template>;
  deleteTemplate(id: string): Promise<void>;
  incrementTemplateUsage(id: string): Promise<Template>;
  rateTemplate(templateId: string, rating: number): Promise<Template>;
}