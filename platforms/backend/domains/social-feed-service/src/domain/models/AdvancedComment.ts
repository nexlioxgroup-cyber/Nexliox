import { Comment } from './Comment';

export interface AdvancedComment extends Comment {
  // Advanced comment fields for the 3-section UX
  likeReason?: string;        // Why the user liked the comment
  dislikeReason?: string;     // Why the user disliked the comment
  opinion?: string;           // User's general opinion on the comment
  
  // Reaction counts for the advanced UX
  likeReasonsCount?: number;
  dislikeReasonsCount?: number;
  opinionsCount?: number;
}