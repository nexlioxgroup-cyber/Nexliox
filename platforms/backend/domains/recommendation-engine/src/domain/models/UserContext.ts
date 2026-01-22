export interface UserContext {
  userId: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  interests?: string[];
  language?: string;
  deviceType?: 'mobile' | 'tablet' | 'desktop';
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  referrer?: string;
  custom?: Record<string, any>;
}