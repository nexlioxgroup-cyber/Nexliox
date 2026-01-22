import { NotificationTemplate, TemplateType } from '../models/NotificationTemplate';

export interface NotificationTemplateRepository {
  create(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate>;
  findById(id: string): Promise<NotificationTemplate | null>;
  findByName(name: string): Promise<NotificationTemplate | null>;
  findByType(type: TemplateType): Promise<NotificationTemplate[]>;
  update(id: string, updates: Partial<NotificationTemplate>): Promise<NotificationTemplate>;
  delete(id: string): Promise<void>;
  listAll(): Promise<NotificationTemplate[]>;
}