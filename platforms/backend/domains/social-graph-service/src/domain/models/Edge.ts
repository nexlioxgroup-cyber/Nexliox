/**
 * Represents an edge in the social graph, representing a relationship between two users.
 * Edges can be of type 'follow', 'block', or 'mute'.
 */
export interface Edge {
  /** Unique identifier for the edge */
  id: string;
  
  /** ID of the user who initiated the relationship */
  fromUserId: string;
  
  /** ID of the user who is the target of the relationship */
  toUserId: string;
  
  /** Type of relationship: follow, block, or mute */
  type: 'follow' | 'block' | 'mute';
  
  /** Optional metadata associated with the edge */
  metadata?: Record<string, any>;
  
  /** Timestamp when the edge was created */
  createdAt: Date;
  
  /** Timestamp when the edge was last updated */
  updatedAt: Date;
}