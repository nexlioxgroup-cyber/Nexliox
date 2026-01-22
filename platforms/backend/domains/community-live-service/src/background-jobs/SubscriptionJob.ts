import { CommunityService } from "../application/services/CommunityService";
import { logger } from "../utils/logger";
import { withSpan } from "../utils/tracing";
import { incrementSubscriptionPaymentSuccess } from "../presentation/middleware/metrics";

export class SubscriptionJob {
  constructor(private readonly communityService: CommunityService) {}

  async runSubscriptionGraceHandler() {
    return withSpan("runSubscriptionGraceHandler", async () => {
      try {
        logger.info("Running subscription grace handler job");

        // Find memberships that are about to expire (within 7 days)
        const expiringMemberships =
          await this.communityService.findMembershipsExpiringSoon(7);

        // Process each expiring membership
        for (const membership of expiringMemberships) {
          try {
            // Send notification to user (in a real implementation, this would integrate with a notification service)
            logger.info(
              `Sending expiration notice for membership ${membership.id} in community ${membership.communityId} to user ${membership.userId}`,
            );

            // Extend grace period by 3 days for active members
            const gracePeriodExtension = new Date();
            gracePeriodExtension.setDate(gracePeriodExtension.getDate() + 3);

            await this.communityService.updateMember(membership.id, {
              expiresAt: gracePeriodExtension,
            });

            logger.info(
              `Extended grace period for membership ${membership.id}`,
            );
          } catch (error) {
            logger.error(
              `Error processing expiring membership ${membership.id}`,
              { error },
            );
          }
        }

        logger.info(
          `Subscription grace handler job completed. Processed ${expiringMemberships.length} memberships.`,
        );
      } catch (error) {
        logger.error("Error in subscription grace handler job", { error });
      }
    });
  }

  async runExpiredMembershipCleanup() {
    return withSpan("runExpiredMembershipCleanup", async () => {
      try {
        logger.info("Running expired membership cleanup job");

        // Find memberships that have expired and passed the grace period
        const expiredMemberships =
          await this.communityService.findExpiredMemberships();

        // Process each expired membership
        for (const membership of expiredMemberships) {
          try {
            // Mark membership as expired by setting left_at timestamp
            await this.communityService.updateMember(membership.id, {
              leftAt: new Date(),
            });

            // Send notification to user (in a real implementation, this would integrate with a notification service)
            logger.info(
              `Membership ${membership.id} in community ${membership.communityId} has expired for user ${membership.userId}`,
            );

            logger.info(`Expired membership ${membership.id} marked as left`);
          } catch (error) {
            logger.error(
              `Error processing expired membership ${membership.id}`,
              { error },
            );
          }
        }

        logger.info(
          `Expired membership cleanup job completed. Processed ${expiredMemberships.length} memberships.`,
        );
      } catch (error) {
        logger.error("Error in expired membership cleanup job", { error });
      }
    });
  }
}
