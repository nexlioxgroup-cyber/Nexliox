import { UserPreference } from '../models/UserPreference';

export interface UserPreferenceRepository {
  findByUserId(userId: string): Promise<UserPreference[]>;
  findByUserIdAndCategory(userId: string, category: string): Promise<UserPreference | null>;
  save(userPreference: UserPreference): Promise<UserPreference>;
  update(userPreference: UserPreference): Promise<UserPreference>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}