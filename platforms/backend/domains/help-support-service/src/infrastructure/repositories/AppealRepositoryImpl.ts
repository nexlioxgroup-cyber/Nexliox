import { Appeal, AppealStatus, AppealType } from '../../domain/models/Appeal';
import { AppealRepository } from '../../domain/repositories/AppealRepository';

// Mock implementation - in a real application, this would connect to a database
export class AppealRepositoryImpl implements AppealRepository {
  private appeals: Appeal[] = [];

  async create(appealData: Omit<Appeal, 'id' | 'createdAt' | 'updatedAt'>): Promise<Appeal> {
    const appeal: Appeal = {
      ...appealData,
      id: `appeal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.appeals.push(appeal);
    return appeal;
  }

  async findById(id: string): Promise<Appeal | null> {
    return this.appeals.find(appeal => appeal.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Appeal[]> {
    return this.appeals.filter(appeal => appeal.userId === userId);
  }

  async findByStatus(status: AppealStatus): Promise<Appeal[]> {
    return this.appeals.filter(appeal => appeal.status === status);
  }

  async findByType(appealType: AppealType): Promise<Appeal[]> {
    return this.appeals.filter(appeal => appeal.appealType === appealType);
  }

  async findByOriginalActionId(originalActionId: string): Promise<Appeal[]> {
    return this.appeals.filter(appeal => appeal.originalActionId === originalActionId);
  }

  async update(id: string, updates: Partial<Appeal>): Promise<Appeal> {
    const index = this.appeals.findIndex(appeal => appeal.id === id);
    if (index === -1) {
      throw new Error('Appeal not found');
    }

    const updatedAppeal = {
      ...this.appeals[index],
      ...updates,
      updatedAt: new Date()
    };

    this.appeals[index] = updatedAppeal;
    return updatedAppeal;
  }

  async delete(id: string): Promise<void> {
    const initialLength = this.appeals.length;
    this.appeals = this.appeals.filter(appeal => appeal.id !== id);
    
    if (this.appeals.length === initialLength) {
      throw new Error('Appeal not found');
    }
  }

  async findAll(): Promise<Appeal[]> {
    return [...this.appeals];
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Appeal[]> {
    return this.appeals.filter(appeal => 
      appeal.submittedAt >= startDate && appeal.submittedAt <= endDate
    );
  }
}