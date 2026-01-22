export enum AppealStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  UNDER_REVIEW = 'under_review'
}

export enum AppealType {
  MODERATION = 'moderation',
  CONTENT_REMOVAL = 'content_removal',
  ACCOUNT_SUSPENSION = 'account_suspension',
  FEATURE_RESTRICTION = 'feature_restriction'
}

export interface Appeal {
  id: string;
  userId: string;
  originalActionId: string; // ID of the original action being appealed (e.g., ticket id, moderation action id)
  appealType: AppealType;
  reason: string;
  status: AppealStatus;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string; // ID of the moderator/reviewer
  resolutionNotes?: string;
  originalDecision: string; // Description of the original decision being appealed
  evidence?: string[]; // Array of evidence file IDs or URLs
  createdAt: Date;
  updatedAt: Date;
}

export interface AppealWithDetails extends Appeal {
  user?: any; // User details from user-profile-service
  originalActionDetails?: any; // Details of the original action being appealed
}