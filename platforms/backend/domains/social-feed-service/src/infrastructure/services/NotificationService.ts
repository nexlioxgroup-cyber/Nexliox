export interface NotificationService {
  notifyPostLike(userId: string, postId: string, likerId: string): Promise<void>;
  notifyComment(userId: string, postId: string, commenterId: string, comment: string): Promise<void>;
  notifyCommentLike(userId: string, commentId: string, likerId: string): Promise<void>;
  notifyCommentLikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void>;
  notifyCommentDislikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void>;
  notifyCommentOpinion(userId: string, commentId: string, opinionatorId: string, opinion: string): Promise<void>;
  notifyPostMention(userId: string, postId: string, mentionerId: string): Promise<void>;
  notifyCommentMention(userId: string, commentId: string, mentionerId: string): Promise<void>;
}

export class NotificationServiceImpl implements NotificationService {
  async notifyPostLike(userId: string, postId: string, likerId: string): Promise<void> {
    // In a real implementation, this would send a notification
    // via push notification, email, or in-app notification
    console.log(`Notifying user ${userId} that ${likerId} liked their post ${postId}`);
  }

  async notifyComment(userId: string, postId: string, commenterId: string, comment: string): Promise<void> {
    // Send comment notification
    console.log(`Notifying user ${userId} that ${commenterId} commented on their post ${postId}: ${comment}`);
  }

  async notifyCommentLike(userId: string, commentId: string, likerId: string): Promise<void> {
    // Send comment like notification
    console.log(`Notifying user ${userId} that ${likerId} liked their comment ${commentId}`);
  }

  async notifyCommentLikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {
    // Send comment like reason notification
    console.log(`Notifying user ${userId} that ${likerId} liked their comment ${commentId} with reason: ${reason}`);
  }

  async notifyCommentDislikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {
    // Send comment dislike reason notification
    console.log(`Notifying user ${userId} that ${likerId} disliked their comment ${commentId} with reason: ${reason}`);
  }

  async notifyCommentOpinion(userId: string, commentId: string, opinionatorId: string, opinion: string): Promise<void> {
    // Send comment opinion notification
    console.log(`Notifying user ${userId} that ${opinionatorId} shared an opinion on their comment ${commentId}: ${opinion}`);
  }

  async notifyPostMention(userId: string, postId: string, mentionerId: string): Promise<void> {
    // Send post mention notification
    console.log(`Notifying user ${userId} that ${mentionerId} mentioned them in post ${postId}`);
  }

  async notifyCommentMention(userId: string, commentId: string, mentionerId: string): Promise<void> {
    // Send comment mention notification
    console.log(`Notifying user ${userId} that ${mentionerId} mentioned them in comment ${commentId}`);
  }
}