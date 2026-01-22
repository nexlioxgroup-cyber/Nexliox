import { VideoService } from '../application/services/VideoService';
import { CopyrightDisputeRepository } from '../domain/repositories/CopyrightDisputeRepository';
import { CopyrightMatchRepository } from '../domain/repositories/CopyrightMatchRepository';
import { CopyrightDispute } from '../domain/models/CopyrightDispute';
import { CopyrightMatch } from '../domain/models/CopyrightMatch';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';

export class DisputeResolutionWorker {
  private readonly videoService: VideoService;
  private readonly copyrightDisputeRepository: CopyrightDisputeRepository;
  private readonly copyrightMatchRepository: CopyrightMatchRepository;
  private resolutionInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService, 
    copyrightDisputeRepository: CopyrightDisputeRepository,
    copyrightMatchRepository: CopyrightMatchRepository
  ) {
    this.videoService = videoService;
    this.copyrightDisputeRepository = copyrightDisputeRepository;
    this.copyrightMatchRepository = copyrightMatchRepository;
  }

  /**
   * Start resolving copyright disputes
   * @param intervalMs Resolution interval in milliseconds (default: 7200000ms = 2 hours)
   */
  start(intervalMs: number = 7200000): void {
    if (this.resolutionInterval) {
      console.warn('Dispute Resolution Worker is already running');
      return;
    }

    console.log(`Starting Dispute Resolution Worker with interval ${intervalMs}ms`);
    
    this.resolutionInterval = setInterval(async () => {
      try {
        await this.resolveDisputes();
      } catch (error) {
        console.error('Error resolving disputes', error);
      }
    }, intervalMs);
  }

  /**
   * Stop resolving copyright disputes
   */
  stop(): void {
    if (this.resolutionInterval) {
      clearInterval(this.resolutionInterval);
      this.resolutionInterval = null;
      console.log('Dispute Resolution Worker stopped');
    }
  }

  /**
   * Resolve copyright disputes that are pending resolution
   */
  private async resolveDisputes(): Promise<void> {
    return await withSpan('DisputeResolutionWorker.resolveDisputes', async () => {
      console.debug('Resolving copyright disputes');
      
      try {
        // Query the database for pending copyright disputes
        const pendingDisputes = await this.copyrightDisputeRepository.findPendingDisputes();
        
        if (pendingDisputes.length === 0) {
          console.debug('No pending copyright disputes to resolve');
          return;
        }
        
        console.log(`Found ${pendingDisputes.length} pending copyright disputes to resolve`);
        
        // Process disputes in batches to avoid overwhelming the system
        const batchSize = 10;
        for (let i = 0; i < pendingDisputes.length; i += batchSize) {
          const batch = pendingDisputes.slice(i, i + batchSize);
          
          // Process batch in parallel
          const resolutionPromises = batch.map((dispute: CopyrightDispute) => this.processDispute(dispute));
          await Promise.allSettled(resolutionPromises);
          
          // Add a small delay between batches to avoid overwhelming the system
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.debug('Copyright dispute resolution completed');
      } catch (error) {
        console.error('Error during copyright dispute resolution:', error);
        throw error;
      }
    });
  }

  /**
   * Get copyright match for a dispute
   * @param matchId The ID of the copyright match
   */
  private async getCopyrightMatchForDispute(matchId: string): Promise<CopyrightMatch | null> {
    try {
      return await this.copyrightMatchRepository.findById(matchId);
    } catch (error) {
      console.error(`Error retrieving copyright match ${matchId}:`, error);
      return null;
    }
  }

  /**
   * Check if a user is a repeat filer
   * @param userId The ID of the user
   */
  private async isRepeatFiler(userId: string): Promise<boolean> {
    try {
      // In a real implementation, this would check the database for previous disputes filed by this user
      // Check if the user has filed more than 3 disputes in the last 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentDisputes = await this.copyrightDisputeRepository.findByStatus('resolved');
      
      // Filter disputes by user and date
      const userDisputes = recentDisputes.filter(dispute => 
        dispute.filerUserId === userId && 
        dispute.createdAt >= thirtyDaysAgo
      );
      
      return userDisputes.length > 3;
    } catch (error) {
      console.error(`Error checking if user ${userId} is a repeat filer:`, error);
      return false;
    }
  }

  /**
   * Process a single copyright dispute
   * @param dispute The dispute to process
   */
  private async processDispute(dispute: CopyrightDispute): Promise<void> {
    return await withSpan('DisputeResolutionWorker.processDispute', async () => {
      addSpanAttributes({
        'dispute.id': dispute.id,
        'dispute.videoId': dispute.videoId,
        'dispute.reason': dispute.reason
      });
      
      try {
        console.log(`Processing copyright dispute ${dispute.id} for video ${dispute.videoId}`);
        
        // In a real implementation, you would:
        // 1. Analyze the dispute evidence
        // 2. Check the copyright match details
        // 3. Apply automated resolution rules based on policy
        // 4. Update dispute status and handle any necessary side effects
        // 5. Notify relevant parties of the resolution
        
        // For demonstration, we'll use a simple mock implementation
        // In a real system, this would involve complex legal and policy logic
        
        // More sophisticated resolution logic based on dispute reason, evidence, and policy
        let resolutionStatus: 'resolved' | 'dismissed' | 'escalated' = 'dismissed';
        let resolutionMessage = 'Dispute automatically dismissed';
        
        // Enhanced logic with multiple factors
        const hasStrongEvidence = dispute.evidenceUrls && dispute.evidenceUrls.length > 2;
        
        // Get match score from the associated CopyrightMatch
        let matchScore = 0;
        try {
          const match = await this.getCopyrightMatchForDispute(dispute.matchId);
          matchScore = match?.matchScore || 0;
        } catch (error) {
          console.warn(`Could not retrieve match score for dispute ${dispute.id}:`, error);
        }
        
        const isHighConfidenceMatch = matchScore > 0.95;
        const isRepeatFiler = await this.isRepeatFiler(dispute.filerUserId);
        
        // Resolution rules
        if (dispute.reason.includes('fair_use')) {
          resolutionStatus = 'dismissed';
          resolutionMessage = 'Fair use claim validated';
        } else if (dispute.reason.includes('misidentification') && !isHighConfidenceMatch) {
          resolutionStatus = 'resolved';
          resolutionMessage = 'Misidentification confirmed';
        } else if (hasStrongEvidence && !dispute.reason.includes('fair_use')) {
          resolutionStatus = 'resolved';
          resolutionMessage = 'Strong evidence supports claim';
        } else if (isRepeatFiler && isHighConfidenceMatch) {
          resolutionStatus = 'resolved';
          resolutionMessage = 'Repeat filer with high confidence match';
        } else if (dispute.evidenceUrls && dispute.evidenceUrls.length > 0) {
          resolutionStatus = 'escalated';
          resolutionMessage = 'Evidence requires manual review';
        } else if (isHighConfidenceMatch) {
          resolutionStatus = 'resolved';
          resolutionMessage = 'High confidence automated match';
        } else {
          resolutionStatus = 'escalated';
          resolutionMessage = 'Requires manual review';
        }
        
        // Update dispute status
        await this.copyrightDisputeRepository.update(dispute.id, {
          status: resolutionStatus,
          resolution: resolutionMessage,
          updatedAt: new Date()
        });
        
        console.log(`Resolved copyright dispute ${dispute.id} with status: ${resolutionStatus}`);
        
        // In a real implementation, we would also:
        // 1. Notify the filer and video owner
        // 2. Apply any necessary actions to the video (block, unblock, etc.)
        // 3. Update analytics and metrics
        // 4. Log the resolution for audit purposes
              
        // Log the resolution for audit purposes
        console.log(`Dispute ${dispute.id} resolved with status: ${resolutionStatus}, message: ${resolutionMessage}`);
        
      } catch (error) {
        console.error(`Error processing copyright dispute ${dispute.id}:`, error);
        // In a real implementation, we might want to flag this dispute for manual review
        throw error;
      }
    });
  }
}