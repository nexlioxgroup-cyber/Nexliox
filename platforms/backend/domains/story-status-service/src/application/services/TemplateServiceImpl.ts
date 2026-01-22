import { TemplateService } from './TemplateService';
import { Template } from '../../domain/models';
import { TemplateRepository } from '../../domain/repositories';

export class TemplateServiceImpl implements TemplateService {
  constructor(
    private templateRepository: TemplateRepository
  ) {}

  async createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template> {
    // Validate inputs
    if (!template.ownerId || typeof template.ownerId !== 'string') {
      throw new Error('Owner ID is required');
    }
    
    if (!template.name || typeof template.name !== 'string') {
      throw new Error('Template name is required');
    }
    
    if (template.public === undefined) {
      template.public = false;
    }
    
    if (!template.usageCount || template.usageCount < 0) {
      template.usageCount = 0;
    }
    
    if (template.rating === undefined) {
      template.rating = 0.00;
    }
    
    if (template.ratingCount === undefined) {
      template.ratingCount = 0;
    }
    
    if (template.tags && !Array.isArray(template.tags)) {
      throw new Error('Tags must be an array');
    }
    
    return await this.templateRepository.create(template);
  }

  async getTemplateById(id: string): Promise<Template | null> {
    if (!id) {
      throw new Error('Template ID is required');
    }
    
    return await this.templateRepository.findById(id);
  }

  async getTemplatesByOwnerId(ownerId: string): Promise<Template[]> {
    if (!ownerId) {
      throw new Error('Owner ID is required');
    }
    
    return await this.templateRepository.findByOwnerId(ownerId);
  }

  async getPublicTemplates(): Promise<Template[]> {
    return await this.templateRepository.findPublic();
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    if (!category) {
      throw new Error('Category is required');
    }
    
    return await this.templateRepository.findByCategory(category);
  }

  async getTemplatesByTag(tag: string): Promise<Template[]> {
    if (!tag) {
      throw new Error('Tag is required');
    }
    
    return await this.templateRepository.findByTag(tag);
  }

  async searchTemplatesByName(name: string): Promise<Template[]> {
    if (!name) {
      throw new Error('Name is required');
    }
    
    return await this.templateRepository.searchByName(name);
  }

  async getTopRatedTemplates(limit?: number): Promise<Template[]> {
    return await this.templateRepository.findTopRated(limit);
  }

  async updateTemplate(template: Template): Promise<Template> {
    if (!template.id) {
      throw new Error('Template ID is required');
    }
    
    return await this.templateRepository.update(template);
  }

  async deleteTemplate(id: string): Promise<void> {
    if (!id) {
      throw new Error('Template ID is required');
    }
    
    await this.templateRepository.delete(id);
  }

  async incrementTemplateUsage(id: string): Promise<Template> {
    if (!id) {
      throw new Error('Template ID is required');
    }
    
    return await this.templateRepository.incrementUsage(id);
  }

  async rateTemplate(templateId: string, rating: number): Promise<Template> {
    if (!templateId) {
      throw new Error('Template ID is required');
    }
    
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    
    return await this.templateRepository.updateRating(templateId, rating);
  }
}