/**
 * Represents an audit log entry for edge operations in the social graph.
 * Tracks all actions performed on edges for compliance and analytics purposes.
 */
export interface EdgeAudit {
  /** Unique identifier for the audit entry */
  id: string;
  
  /** ID of the user who performed the action */
  fromUserId: string;
  
  /** ID of the user who was the target of the action */
  toUserId: string;
  
  /** Type of action performed: various social graph operations */
  action: 'follow' | 'unfollow' | 'block' | 'unblock' | 'mute' | 'unmute' | 'professional_connection_created' | 'professional_connection_removed' | 'local_discovery_request' | 'conversation_starters_requested' | 'meetup_suggestions_requested' | 'activity_prompts_requested';
  
  /** Optional metadata associated with the audit entry */
  metadata?: Record<string, any>;
  
  /** Timestamp when the action was performed */
  createdAt: Date;
}