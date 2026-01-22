import { 
  ContentFormat, 
  CreateContentFormatInput, 
  UpdateContentFormatInput 
} from '@domain/models/ContentFormat';
import { ContentFormatRepository } from '@domain/repositories/ContentFormatRepository';
import { trace } from '@observability/tracing';
import { 
  incrementBusinessOperationCount, 
  recordBusinessOperationDuration 
} from '@observability/metrics';

export class ContentFormatService {
  constructor(
    private contentFormatRepository: ContentFormatRepository
  ) {}

  async createContentFormat(input: CreateContentFormatInput): Promise<ContentFormat> {
    return await trace('contentFormat.create', async () => {
      const startTime = Date.now();
      
      try {
        // Validate input
        if (!input.name || input.name.trim().length === 0) {
          throw new Error('Content format name is required');
        }

        if (!input.formatSchema) {
          throw new Error('Content format schema is required');
        }

        if (!input.createdBy) {
          throw new Error('Created by user ID is required');
        }

        // Check if format with same name already exists
        const existingFormat = await this.contentFormatRepository.findByName(input.name);
        if (existingFormat) {
          throw new Error(`Content format with name ${input.name} already exists`);
        }

        // Create the content format
        const contentFormat = await this.contentFormatRepository.create(input);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.create');
        recordBusinessOperationDuration('contentFormat.create', duration);
        
        return contentFormat;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.create.error');
        throw error;
      }
    });
  }

  async getContentFormatById(id: string): Promise<ContentFormat | null> {
    return await trace('contentFormat.get', async () => {
      const startTime = Date.now();
      
      try {
        const contentFormat = await this.contentFormatRepository.findById(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.get');
        recordBusinessOperationDuration('contentFormat.get', duration);
        
        return contentFormat;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.get.error');
        throw error;
      }
    });
  }

  async getContentFormatByName(name: string): Promise<ContentFormat | null> {
    return await trace('contentFormat.getByName', async () => {
      const startTime = Date.now();
      
      try {
        const contentFormat = await this.contentFormatRepository.findByName(name);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.getByName');
        recordBusinessOperationDuration('contentFormat.getByName', duration);
        
        return contentFormat;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.getByName.error');
        throw error;
      }
    });
  }

  async getActiveContentFormats(): Promise<ContentFormat[]> {
    return await trace('contentFormat.getActive', async () => {
      const startTime = Date.now();
      
      try {
        const contentFormats = await this.contentFormatRepository.findByActiveStatus(true);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.getActive');
        recordBusinessOperationDuration('contentFormat.getActive', duration);
        
        return contentFormats;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.getActive.error');
        throw error;
      }
    });
  }

  async getAllContentFormats(): Promise<ContentFormat[]> {
    return await trace('contentFormat.getAll', async () => {
      const startTime = Date.now();
      
      try {
        // Get both active and inactive formats
        const activeFormats = await this.contentFormatRepository.findByActiveStatus(true);
        const inactiveFormats = await this.contentFormatRepository.findByActiveStatus(false);
        
        // Combine and sort by creation date (newest first)
        const allFormats = [...activeFormats, ...inactiveFormats].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        );
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.getAll');
        recordBusinessOperationDuration('contentFormat.getAll', duration);
        
        return allFormats;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.getAll.error');
        throw error;
      }
    });
  }

  async updateContentFormat(input: UpdateContentFormatInput): Promise<ContentFormat> {
    return await trace('contentFormat.update', async () => {
      const startTime = Date.now();
      
      try {
        const existingFormat = await this.contentFormatRepository.findById(input.id);
        if (!existingFormat) {
          throw new Error(`Content format with id ${input.id} not found`);
        }

        const updatedFormat = await this.contentFormatRepository.update(input);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.update');
        recordBusinessOperationDuration('contentFormat.update', duration);
        
        return updatedFormat;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.update.error');
        throw error;
      }
    });
  }

  async activateContentFormat(id: string): Promise<ContentFormat | null> {
    return await trace('contentFormat.activate', async () => {
      const startTime = Date.now();
      
      try {
        const result = await this.contentFormatRepository.activate(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.activate');
        recordBusinessOperationDuration('contentFormat.activate', duration);
        
        return result;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.activate.error');
        throw error;
      }
    });
  }

  async deactivateContentFormat(id: string): Promise<ContentFormat | null> {
    return await trace('contentFormat.deactivate', async () => {
      const startTime = Date.now();
      
      try {
        const result = await this.contentFormatRepository.deactivate(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.deactivate');
        recordBusinessOperationDuration('contentFormat.deactivate', duration);
        
        return result;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.deactivate.error');
        throw error;
      }
    });
  }

  async deleteContentFormat(id: string): Promise<boolean> {
    return await trace('contentFormat.delete', async () => {
      const startTime = Date.now();
      
      try {
        const existingFormat = await this.contentFormatRepository.findById(id);
        if (!existingFormat) {
          throw new Error(`Content format with id ${id} not found`);
        }

        const result = await this.contentFormatRepository.delete(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('contentFormat.delete');
        recordBusinessOperationDuration('contentFormat.delete', duration);
        
        return result;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('contentFormat.delete.error');
        throw error;
      }
    });
  }
}