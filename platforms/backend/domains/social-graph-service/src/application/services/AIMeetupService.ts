import { MeetupSuggestion } from './SocialGraphService';

export interface AIMeetupService {
  /**
   * Get AI-generated meetup suggestions for a user
   * @param userId The ID of the user requesting suggestions
   * @param location Optional location to base suggestions on
   * @param interests Optional array of interests to match
   * @returns Array of meetup suggestions
   */
  getMeetupSuggestions(
    userId: string,
    location?: { latitude: number, longitude: number, name?: string },
    interests?: string[]
  ): Promise<MeetupSuggestion[]>;

  /**
   * Create a new meetup event suggestion
   * @param title Title of the meetup
   * @param description Description of the meetup
   * @param location Location of the meetup
   * @param timeSuggestion Suggested time for the meetup
   * @param category Category of the meetup
   * @param maxParticipants Maximum number of participants
   * @param creatorId ID of the user creating the meetup
   * @param interests Optional interests associated with the meetup
   * @returns Created meetup suggestion
   */
  createMeetupSuggestion(
    title: string,
    description: string,
    location: { latitude: number, longitude: number, name?: string },
    timeSuggestion: Date,
    category: string,
    maxParticipants: number,
    creatorId: string,
    interests?: string[]
  ): Promise<MeetupSuggestion>;

  /**
   * Join an existing meetup
   * @param meetupId ID of the meetup to join
   * @param userId ID of the user joining
   * @returns Updated meetup suggestion
   */
  joinMeetup(meetupId: string, userId: string): Promise<MeetupSuggestion>;

  /**
   * Leave an existing meetup
   * @param meetupId ID of the meetup to leave
   * @param userId ID of the user leaving
   * @returns Updated meetup suggestion
   */
  leaveMeetup(meetupId: string, userId: string): Promise<MeetupSuggestion>;
}

export class AIMeetupServiceImpl implements AIMeetupService {
  private meetups: Map<string, MeetupSuggestion> = new Map();

  async getMeetupSuggestions(
    userId: string,
    location?: { latitude: number, longitude: number, name?: string },
    interests: string[] = []
  ): Promise<MeetupSuggestion[]> {
    // In a real implementation, this would call an AI service to generate personalized suggestions
    // For now, we'll return some sample meetup suggestions based on interests
    
    const now = new Date();
    const baseLocation = location || { latitude: 37.7749, longitude: -122.4194, name: 'San Francisco' };
    
    const suggestions: MeetupSuggestion[] = [];
    
    // Generate suggestions based on interests
    if (interests.includes('technology') || interests.length === 0) {
      suggestions.push({
        id: `meetup_${Date.now()}_tech`,
        title: 'Tech Innovation Meetup',
        description: 'Discuss the latest trends in tech and innovation',
        location: {
          latitude: baseLocation.latitude,
          longitude: baseLocation.longitude,
          name: baseLocation.name || 'Nearby Location'
        },
        timeSuggestion: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        category: 'technology',
        participants: [],
        maxParticipants: 20,
        relevanceScore: interests.includes('technology') ? 0.9 : 0.6,
        createdAt: now,
        metadata: { interests: interests.includes('technology') ? ['technology'] : [] }
      });
    }
    
    if (interests.includes('sustainability') || interests.length === 0) {
      suggestions.push({
        id: `meetup_${Date.now()}_sustain`,
        title: 'Sustainable Practices Workshop',
        description: 'Learn about sustainable practices in your industry',
        location: {
          latitude: baseLocation.latitude,
          longitude: baseLocation.longitude,
          name: baseLocation.name || 'Nearby Location'
        },
        timeSuggestion: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        category: 'sustainability',
        participants: [],
        maxParticipants: 15,
        relevanceScore: interests.includes('sustainability') ? 0.85 : 0.55,
        createdAt: now,
        metadata: { interests: interests.includes('sustainability') ? ['sustainability'] : [] }
      });
    }
    
    if (interests.includes('networking') || interests.length === 0) {
      suggestions.push({
        id: `meetup_${Date.now()}_network`,
        title: 'Professional Networking Event',
        description: 'Connect with professionals in your field',
        location: {
          latitude: baseLocation.latitude,
          longitude: baseLocation.longitude,
          name: baseLocation.name || 'Nearby Location'
        },
        timeSuggestion: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        category: 'networking',
        participants: [],
        maxParticipants: 25,
        relevanceScore: interests.includes('networking') ? 0.9 : 0.6,
        createdAt: now,
        metadata: { interests: interests.includes('networking') ? ['networking'] : [] }
      });
    }
    
    // Sort by relevance score
    return suggestions.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  async createMeetupSuggestion(
    title: string,
    description: string,
    location: { latitude: number, longitude: number, name?: string },
    timeSuggestion: Date,
    category: string,
    maxParticipants: number,
    creatorId: string,
    interests: string[] = []
  ): Promise<MeetupSuggestion> {
    const newMeetup: MeetupSuggestion = {
      id: `meetup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        name: location.name || 'New Meetup Location'
      },
      timeSuggestion,
      category,
      participants: [creatorId],
      maxParticipants,
      relevanceScore: 1.0, // High relevance for creator
      createdAt: new Date(),
      metadata: { interests, creatorId }
    };
    
    this.meetups.set(newMeetup.id, newMeetup);
    return newMeetup;
  }

  async joinMeetup(meetupId: string, userId: string): Promise<MeetupSuggestion> {
    const meetup = this.meetups.get(meetupId);
    if (!meetup) {
      throw new Error('Meetup not found');
    }
    
    // Check if user is already participating
    if (meetup.participants.includes(userId)) {
      return meetup; // Already joined
    }
    
    // Check if meetup is full
    if (meetup.participants.length >= meetup.maxParticipants) {
      throw new Error('Meetup is full');
    }
    
    // Add user to participants
    const updatedParticipants = [...meetup.participants, userId];
    const updatedMeetup = {
      ...meetup,
      participants: updatedParticipants
    };
    
    this.meetups.set(meetupId, updatedMeetup);
    return updatedMeetup;
  }

  async leaveMeetup(meetupId: string, userId: string): Promise<MeetupSuggestion> {
    const meetup = this.meetups.get(meetupId);
    if (!meetup) {
      throw new Error('Meetup not found');
    }
    
    // Remove user from participants
    const updatedParticipants = meetup.participants.filter(id => id !== userId);
    const updatedMeetup = {
      ...meetup,
      participants: updatedParticipants
    };
    
    this.meetups.set(meetupId, updatedMeetup);
    return updatedMeetup;
  }
}