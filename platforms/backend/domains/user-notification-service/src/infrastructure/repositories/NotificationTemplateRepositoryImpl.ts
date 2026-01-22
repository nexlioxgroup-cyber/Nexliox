import { NotificationTemplate, TemplateType } from '../../domain/models/NotificationTemplate';
import { NotificationTemplateRepository } from '../../domain/repositories/NotificationTemplateRepository';

export class NotificationTemplateRepositoryImpl implements NotificationTemplateRepository {
  private templates: Map<string, NotificationTemplate> = new Map();
  private nameIndex: Map<string, string> = new Map(); // name -> id

  constructor() {
    // Initialize with some default templates
    this.initializeDefaultTemplates();
  }

  private initializeDefaultTemplates(): void {
    // Welcome template
    const welcomeTemplate: NotificationTemplate = {
      id: 'template-welcome-1',
      name: 'Welcome Email',
      type: TemplateType.WELCOME,
      subject: 'Welcome to Our Platform!',
      content: 'Hello {{name}}, welcome to our platform! We are excited to have you on board.',
      variables: ['name'],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Verification template
    const verificationTemplate: NotificationTemplate = {
      id: 'template-verification-1',
      name: 'Email Verification',
      type: TemplateType.VERIFICATION,
      subject: 'Please Verify Your Email Address',
      content: 'Hello {{name}}, please verify your email address by clicking on the following link: {{link}}',
      variables: ['name', 'link'],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Password reset template
    const passwordResetTemplate: NotificationTemplate = {
      id: 'template-password-reset-1',
      name: 'Password Reset',
      type: TemplateType.PASSWORD_RESET,
      subject: 'Password Reset Request',
      content: 'Hello {{name}}, you have requested to reset your password. Please click on the following link to reset: {{link}}',
      variables: ['name', 'link'],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add templates to the store
    this.templates.set(welcomeTemplate.id, welcomeTemplate);
    this.templates.set(verificationTemplate.id, verificationTemplate);
    this.templates.set(passwordResetTemplate.id, passwordResetTemplate);
    
    // Add to name index
    this.nameIndex.set(welcomeTemplate.name, welcomeTemplate.id);
    this.nameIndex.set(verificationTemplate.name, verificationTemplate.id);
    this.nameIndex.set(passwordResetTemplate.name, passwordResetTemplate.id);
  }

  async create(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate> {
    // Check if template with the same name already exists
    if (this.nameIndex.has(template.name)) {
      throw new Error('Notification template with this name already exists');
    }

    const newTemplate: NotificationTemplate = {
      id: this.generateId(),
      ...template,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.templates.set(newTemplate.id, newTemplate);
    this.nameIndex.set(newTemplate.name, newTemplate.id);
    
    return newTemplate;
  }

  async findById(id: string): Promise<NotificationTemplate | null> {
    const template = this.templates.get(id);
    return template || null;
  }

  async findByName(name: string): Promise<NotificationTemplate | null> {
    const id = this.nameIndex.get(name);
    if (!id) {
      return null;
    }
    return this.findById(id);
  }

  async findByType(type: TemplateType): Promise<NotificationTemplate[]> {
    const result: NotificationTemplate[] = [];
    const templatesArray = Array.from(this.templates.values());
    for (let i = 0; i < templatesArray.length; i++) {
      const template = templatesArray[i];
      if (template.type === type) {
        result.push(template);
      }
    }
    return result;
  }

  async update(id: string, updates: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    const existingTemplate = this.templates.get(id);
    
    if (!existingTemplate) {
      throw new Error('Notification template not found');
    }
    
    // If name is being updated, update the index
    if (updates.name && updates.name !== existingTemplate.name) {
      this.nameIndex.delete(existingTemplate.name);
      this.nameIndex.set(updates.name, id);
    }
    
    const updatedTemplate = {
      ...existingTemplate,
      ...updates,
      updatedAt: new Date()
    };
    
    this.templates.set(id, updatedTemplate);
    return updatedTemplate;
  }

  async delete(id: string): Promise<void> {
    const template = this.templates.get(id);
    if (template) {
      this.nameIndex.delete(template.name);
      this.templates.delete(id);
    }
  }

  async listAll(): Promise<NotificationTemplate[]> {
    return Array.from(this.templates.values());
  }

  private generateId(): string {
    return 'template-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
}