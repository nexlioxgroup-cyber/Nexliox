import { HelpCircle } from '../../domain/models/HelpCircle';
import { HelpCircleRepository } from '../../domain/repositories/HelpCircleRepository';

// Mock implementation - in a real application, this would connect to a database
export class HelpCircleRepositoryImpl implements HelpCircleRepository {
  private helpCircles: HelpCircle[] = [];

  async create(circleData: Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircle> {
    const circle: HelpCircle = {
      ...circleData,
      id: `circle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.helpCircles.push(circle);
    return circle;
  }

  async findById(id: string): Promise<HelpCircle | null> {
    return this.helpCircles.find(circle => circle.id === id) || null;
  }

  async findByName(name: string): Promise<HelpCircle | null> {
    return this.helpCircles.find(circle => circle.name === name) || null;
  }

  async findByOwnerId(ownerId: string): Promise<HelpCircle[]> {
    return this.helpCircles.filter(circle => circle.ownerId === ownerId);
  }

  async findByMemberId(memberId: string): Promise<HelpCircle[]> {
    return this.helpCircles.filter(circle => circle.members.includes(memberId));
  }

  async findByLocation(latitude: number, longitude: number, radius: number): Promise<HelpCircle[]> {
    // Simple distance calculation (inaccurate for large distances but sufficient for demonstration)
    const toRadians = (degrees: number) => degrees * (Math.PI / 180);
    
    return this.helpCircles.filter(circle => {
      const circleLat = circle.location.latitude;
      const circleLon = circle.location.longitude;
      
      // Calculate distance using haversine formula approximation
      const R = 6371e3; // Earth's radius in meters
      const φ1 = toRadians(circleLat);
      const φ2 = toRadians(latitude);
      const Δφ = toRadians(latitude - circleLat);
      const Δλ = toRadians(longitude - circleLon);

      const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

      const distance = R * c; // Distance in meters
      
      return distance <= radius;
    });
  }

  async update(id: string, updates: Partial<HelpCircle>): Promise<HelpCircle> {
    const index = this.helpCircles.findIndex(circle => circle.id === id);
    if (index === -1) {
      throw new Error('HelpCircle not found');
    }

    const updatedCircle = {
      ...this.helpCircles[index],
      ...updates,
      updatedAt: new Date()
    };

    this.helpCircles[index] = updatedCircle;
    return updatedCircle;
  }

  async delete(id: string): Promise<void> {
    const initialLength = this.helpCircles.length;
    this.helpCircles = this.helpCircles.filter(circle => circle.id !== id);
    
    if (this.helpCircles.length === initialLength) {
      throw new Error('HelpCircle not found');
    }
  }

  async addMember(circleId: string, userId: string): Promise<HelpCircle> {
    const circle = await this.findById(circleId);
    if (!circle) {
      throw new Error('HelpCircle not found');
    }

    if (!circle.members.includes(userId)) {
      circle.members.push(userId);
    }

    return await this.update(circleId, circle);
  }

  async removeMember(circleId: string, userId: string): Promise<HelpCircle> {
    const circle = await this.findById(circleId);
    if (!circle) {
      throw new Error('HelpCircle not found');
    }

    circle.members = circle.members.filter(id => id !== userId);
    return await this.update(circleId, circle);
  }

  async findAll(): Promise<HelpCircle[]> {
    return [...this.helpCircles];
  }
}