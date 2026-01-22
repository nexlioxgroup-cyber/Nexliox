import { UserContext } from '../models/UserContext';

export interface UserDiscoveryRepository {
  findUsersByLocation(latitude: number, longitude: number, radius: number): Promise<UserContext[]>;
  findUsersByInterests(interests: string[], limit?: number): Promise<UserContext[]>;
  findSimilarUsers(userId: string, limit?: number): Promise<UserContext[]>;
  findNearbyUsersWithInterests(userId: string, radius: number, interests: string[]): Promise<UserContext[]>;
}