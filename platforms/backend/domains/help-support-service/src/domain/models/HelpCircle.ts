export interface HelpCircle {
  id: string;
  name: string;
  description: string;
  ownerId: string; // User ID of the circle owner
  members: string[]; // Array of user IDs who are members
  location: {
    latitude: number;
    longitude: number;
  };
  radius: number; // Radius in meters
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface HelpCircleWithDetails extends HelpCircle {
  owner?: any; // User details from user-profile-service
  memberDetails?: any[]; // Array of user details
  ticketCount?: number; // Number of active tickets in this circle
}