/**
 * User Settings Repository Interface
 */

import { UserSettings } from './UserSettings';

export interface UserSettingsRepository {
  /**
   * Find user settings by user ID
   * @param userId User ID
   * @returns User settings or null if not found
   */
  findByUserId(userId: string): Promise<UserSettings | null>;

  /**
   * Create new user settings
   * @param settings User settings to create
   * @returns Created user settings
   */
  create(settings: UserSettings): Promise<UserSettings>;

  /**
   * Update user settings
   * @param settings User settings to update
   * @returns Updated user settings
   */
  update(settings: UserSettings): Promise<UserSettings>;

  /**
   * Delete user settings
   * @param userId User ID
   */
  delete(userId: string): Promise<void>;
}