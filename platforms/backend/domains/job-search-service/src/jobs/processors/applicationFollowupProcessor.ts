/**
 * Application Follow-up Processor
 * 
 * Handles automated follow-up actions for job applications:
 * - Reminder emails to applicants
 * - Status check prompts
 * - Interview preparation tips
 * - Thank you note reminders
 */

import { Job } from 'bullmq';
import { ApplicationFollowupData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Application status
type ApplicationStatus = 
  | 'submitted'
  | 'viewed'
  | 'screening'
  | 'interview_scheduled'
  | 'interview_completed'
  | 'offer_received'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

// Application details
interface Application {
  id: string;
  userId: string;
  jobListingId: string;
  status: ApplicationStatus;
  companyName: string;
  jobTitle: string;
  appliedAt: Date;
  lastActivityAt: Date;
  interviews: Array<{
    scheduledAt: Date;
    type: 'phone' | 'video' | 'onsite';
    completed: boolean;
  }>;
}

// Notification content
interface NotificationContent {
  subject: string;
  body: string;
  actionUrl?: string;
  actionText?: string;
}

// Notification service
class NotificationService {
  async sendEmail(userId: string, content: NotificationContent): Promise<boolean> {
    logger.info('Sending email notification', {
      userId,
      subject: content.subject,
    });
    return true;
  }

  async sendPush(userId: string, content: NotificationContent): Promise<boolean> {
    logger.info('Sending push notification', {
      userId,
      subject: content.subject,
    });
    return true;
  }

  async sendInApp(userId: string, content: NotificationContent): Promise<boolean> {
    logger.info('Creating in-app notification', {
      userId,
      subject: content.subject,
    });
    return true;
  }
}

// Content generator
class FollowupContentGenerator {
  generateReminder(application: Application): NotificationContent {
    const daysSinceApplied = Math.floor(
      (Date.now() - application.appliedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      subject: `Application Update: ${application.jobTitle} at ${application.companyName}`,
      body: `
Hi there!

It's been ${daysSinceApplied} days since you applied for the ${application.jobTitle} position at ${application.companyName}.

Here are some tips while you wait:
• Keep your profile updated with any new skills or projects
• Research the company to prepare for potential interviews
• Consider following up with a professional LinkedIn message

Stay positive and keep applying to other opportunities!

Best of luck,
The Nexliox Team
      `.trim(),
      actionUrl: `/jobs/applications/${application.id}`,
      actionText: 'View Application',
    };
  }

  generateStatusCheck(application: Application): NotificationContent {
    return {
      subject: `Check In: How's your application to ${application.companyName}?`,
      body: `
Hi there!

We wanted to check in about your application for ${application.jobTitle} at ${application.companyName}.

Have you heard back from the company? Update your application status to help us provide better job recommendations.

Current status: ${this.formatStatus(application.status)}

If you've had any interviews or received updates, please let us know!

Best,
The Nexliox Team
      `.trim(),
      actionUrl: `/jobs/applications/${application.id}/update`,
      actionText: 'Update Status',
    };
  }

  generateInterviewPrep(application: Application): NotificationContent {
    const upcomingInterview = application.interviews.find(
      i => !i.completed && i.scheduledAt > new Date()
    );

    if (!upcomingInterview) {
      return this.generateReminder(application);
    }

    const daysUntil = Math.ceil(
      (upcomingInterview.scheduledAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    const interviewType = upcomingInterview.type === 'phone' 
      ? 'phone interview'
      : upcomingInterview.type === 'video'
      ? 'video interview'
      : 'on-site interview';

    return {
      subject: `Interview Prep: ${application.jobTitle} at ${application.companyName}`,
      body: `
Hi there!

Your ${interviewType} for ${application.jobTitle} at ${application.companyName} is coming up in ${daysUntil} day${daysUntil > 1 ? 's' : ''}!

Here's your preparation checklist:

📋 Research
• Review the company's recent news and updates
• Understand their products, services, and culture
• Look up your interviewer(s) on LinkedIn

💬 Practice
• Prepare your "tell me about yourself" pitch
• Practice the STAR method for behavioral questions
• Review common technical questions for this role

🎯 Logistics
${upcomingInterview.type === 'video' ? '• Test your camera and microphone\n• Choose a quiet, well-lit location\n• Have a backup plan if tech fails' : ''}
${upcomingInterview.type === 'phone' ? '• Ensure good phone reception\n• Find a quiet place to take the call\n• Have your resume handy' : ''}
${upcomingInterview.type === 'onsite' ? '• Plan your route and timing\n• Prepare professional attire\n• Bring copies of your resume' : ''}

You've got this! 🌟

Best of luck,
The Nexliox Team
      `.trim(),
      actionUrl: `/jobs/applications/${application.id}/interview-prep`,
      actionText: 'View Interview Tips',
    };
  }

  generateThankYou(application: Application): NotificationContent {
    const recentInterview = application.interviews.find(
      i => i.completed && 
      (Date.now() - i.scheduledAt.getTime()) < 24 * 60 * 60 * 1000 // Within 24 hours
    );

    return {
      subject: `Reminder: Send a Thank You Note to ${application.companyName}`,
      body: `
Hi there!

Great job completing your interview for ${application.jobTitle} at ${application.companyName}! 🎉

Don't forget to send a thank you note to your interviewer(s). This small gesture can make a big difference!

Tips for a great thank you note:
• Send it within 24 hours of your interview
• Be specific about something discussed in the interview
• Reiterate your interest in the role
• Keep it professional and concise

Sample template:

---
Dear [Interviewer's Name],

Thank you for taking the time to meet with me today regarding the ${application.jobTitle} position. I enjoyed learning more about [specific topic discussed] and the team's approach to [relevant challenge].

Our conversation reinforced my enthusiasm for joining ${application.companyName} and contributing to [specific goal or project].

Thank you again for your consideration. Please don't hesitate to reach out if you need any additional information.

Best regards,
[Your Name]
---

Good luck!
The Nexliox Team
      `.trim(),
      actionUrl: `/jobs/applications/${application.id}`,
      actionText: 'View Application',
    };
  }

  private formatStatus(status: ApplicationStatus): string {
    const labels: Record<ApplicationStatus, string> = {
      submitted: 'Submitted',
      viewed: 'Viewed by Recruiter',
      screening: 'In Screening',
      interview_scheduled: 'Interview Scheduled',
      interview_completed: 'Interview Completed',
      offer_received: 'Offer Received',
      accepted: 'Accepted',
      rejected: 'Not Selected',
      withdrawn: 'Withdrawn',
    };
    return labels[status];
  }
}

// Application repository
interface ApplicationRepository {
  getApplication(applicationId: string): Promise<Application | null>;
  updateLastFollowup(applicationId: string, type: string): Promise<void>;
  scheduleNextFollowup(applicationId: string, type: string, at: Date): Promise<void>;
}

class ApplicationRepositoryImpl implements ApplicationRepository {
  async getApplication(applicationId: string): Promise<Application | null> {
    // Mock application
    return {
      id: applicationId,
      userId: 'user-123',
      jobListingId: 'job-456',
      status: 'submitted',
      companyName: 'Tech Corp',
      jobTitle: 'Senior Software Engineer',
      appliedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      lastActivityAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      interviews: [],
    };
  }

  async updateLastFollowup(applicationId: string, type: string): Promise<void> {
    logger.debug('Updated last followup', { applicationId, type });
  }

  async scheduleNextFollowup(applicationId: string, type: string, at: Date): Promise<void> {
    logger.debug('Scheduled next followup', { applicationId, type, at });
  }
}

// Processor function
export async function processApplicationFollowupJob(
  job: Job<ApplicationFollowupData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { applicationId, userId, followupType } = job.data;

  logger.info('Processing application followup job', {
    applicationId,
    followupType,
  });

  const notificationService = new NotificationService();
  const contentGenerator = new FollowupContentGenerator();
  const repository = new ApplicationRepositoryImpl();

  try {
    // Get application details
    const application = await repository.getApplication(applicationId);
    if (!application) {
      throw new Error(`Application ${applicationId} not found`);
    }

    // Check if followup is still relevant
    if (application.status === 'rejected' || application.status === 'withdrawn') {
      logger.info('Skipping followup - application closed', {
        applicationId,
        status: application.status,
      });
      return {
        success: true,
        data: { skipped: true, reason: 'Application no longer active' },
        duration: Date.now() - startTime,
      };
    }

    // Generate content based on followup type
    let content: NotificationContent;
    switch (followupType) {
      case 'reminder':
        content = contentGenerator.generateReminder(application);
        break;
      case 'status_check':
        content = contentGenerator.generateStatusCheck(application);
        break;
      case 'interview_prep':
        content = contentGenerator.generateInterviewPrep(application);
        break;
      case 'thank_you':
        content = contentGenerator.generateThankYou(application);
        break;
      default:
        throw new Error(`Unknown followup type: ${followupType}`);
    }

    // Send notifications through multiple channels
    const [emailSent, pushSent, inAppSent] = await Promise.all([
      notificationService.sendEmail(userId, content),
      notificationService.sendPush(userId, {
        subject: content.subject,
        body: content.body.substring(0, 100) + '...',
        actionUrl: content.actionUrl,
        actionText: content.actionText,
      }),
      notificationService.sendInApp(userId, content),
    ]);

    // Update last followup timestamp
    await repository.updateLastFollowup(applicationId, followupType);

    // Schedule next followup based on type
    if (followupType === 'reminder' && application.status === 'submitted') {
      // Schedule status check in 7 days
      const nextFollowup = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await repository.scheduleNextFollowup(applicationId, 'status_check', nextFollowup);
    }

    const duration = Date.now() - startTime;
    logger.info('Application followup completed', {
      applicationId,
      followupType,
      duration,
      emailSent,
      pushSent,
      inAppSent,
    });

    return {
      success: true,
      data: {
        applicationId,
        followupType,
        channelsSent: { email: emailSent, push: pushSent, inApp: inAppSent },
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Application followup failed', {
      applicationId,
      error: errorMessage,
      duration,
    });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processApplicationFollowupJob;
