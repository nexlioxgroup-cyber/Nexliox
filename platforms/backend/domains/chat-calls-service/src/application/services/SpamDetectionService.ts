import { Message } from "../../domain/models/Message";

export interface SpamDetectionResult {
  isSpam: boolean;
  confidence: number;
  reasons: string[];
}

export class SpamDetectionService {
  private messageCountMap: Map<string, { count: number; lastReset: number }> =
    new Map();
  private muteMap: Map<string, number> = new Map(); // userId -> unmute timestamp

  /**
   * Check if a user is currently muted
   * @param userId The user ID to check
   * @returns true if user is muted, false otherwise
   */
  public isUserMuted(userId: string): boolean {
    const unmuteTime = this.muteMap.get(userId);
    if (!unmuteTime) return false;

    // If mute period has expired, remove from map
    if (Date.now() > unmuteTime) {
      this.muteMap.delete(userId);
      return false;
    }

    return true;
  }

  /**
   * Detect spam in a message and apply auto-mute logic
   * @param userId The user ID sending the message
   * @param message The message content
   * @param conversationId The conversation ID
   * @returns Spam detection result
   */
  public async detectSpam(
    userId: string,
    message: string,
    conversationId: string,
  ): Promise<SpamDetectionResult> {
    // Check if user is already muted
    if (this.isUserMuted(userId)) {
      return {
        isSpam: true,
        confidence: 1.0,
        reasons: ["User is currently muted"],
      };
    }

    // Get or initialize message count for this user
    const userKey = `${userId}:${conversationId}`;
    const now = Date.now();
    const oneMinute = 60 * 1000;

    let userMessageData = this.messageCountMap.get(userKey);
    if (!userMessageData || now - userMessageData.lastReset > oneMinute) {
      userMessageData = { count: 0, lastReset: now };
      this.messageCountMap.set(userKey, userMessageData);
    }

    // Increment message count
    userMessageData.count++;

    // Check for spam patterns
    const spamReasons: string[] = [];
    let confidence = 0;

    // Check for excessive messaging (>100 messages in 60s)
    if (userMessageData.count > 100) {
      spamReasons.push("Excessive messaging (>100 messages per minute)");
      confidence += 0.4;
    }

    // Check for repeated messages
    if (this.isRepeatedMessage(userId, message)) {
      spamReasons.push("Repeated message detected");
      confidence += 0.3;
    }

    // Check for suspicious content patterns
    if (this.hasSuspiciousContent(message)) {
      spamReasons.push("Suspicious content detected");
      confidence += 0.3;
    }

    // Apply auto-mute logic if spam is detected
    if (confidence >= 0.5 && spamReasons.length >= 2) {
      // Mute user for 1 hour
      const muteDuration = 60 * 60 * 1000; // 1 hour in milliseconds
      this.muteMap.set(userId, Date.now() + muteDuration);

      // Log escalation (in a real implementation, this would send to a moderation system)
      console.log(`User ${userId} auto-muted for 1 hour due to spam detection`);

      return {
        isSpam: true,
        confidence,
        reasons: spamReasons,
      };
    }

    return {
      isSpam: false,
      confidence,
      reasons: spamReasons,
    };
  }

  /**
   * Check if a message is repeated
   * @param userId The user ID
   * @param message The message content
   * @returns true if message is repeated, false otherwise
   */
  private isRepeatedMessage(userId: string, message: string): boolean {
    // In a real implementation, this would check against recent messages
    // For now, we'll use a simple heuristic
    return (
      message.length > 10 &&
      message.split("").every((char) => char === message[0])
    );
  }

  /**
   * Check for suspicious content patterns
   * @param message The message content
   * @returns true if suspicious content is detected, false otherwise
   */
  private hasSuspiciousContent(message: string): boolean {
    // Convert to lowercase for case-insensitive matching
    const lowerMessage = message.toLowerCase();

    // Common spam keywords (this is a simplified example)
    const spamKeywords = [
      "click here",
      "free money",
      "win now",
      "urgent response",
      "limited time",
      "act now",
      "guaranteed",
      "no risk",
    ];

    // Check for spam keywords
    for (const keyword of spamKeywords) {
      if (lowerMessage.includes(keyword)) {
        return true;
      }
    }

    // Check for excessive caps
    const capsRatio = (message.match(/[A-Z]/g) || []).length / message.length;
    if (capsRatio > 0.7 && message.length > 10) {
      return true;
    }

    // Check for excessive special characters
    const specialCharCount = (message.match(/[^a-zA-Z0-9\s]/g) || []).length;
    const specialCharRatio = specialCharCount / message.length;
    if (specialCharRatio > 0.3 && message.length > 10) {
      return true;
    }

    return false;
  }

  /**
   * Get remaining mute time for a user
   * @param userId The user ID
   * @returns Remaining mute time in milliseconds, or 0 if not muted
   */
  public getRemainingMuteTime(userId: string): number {
    const unmuteTime = this.muteMap.get(userId);
    if (!unmuteTime) return 0;

    const remaining = unmuteTime - Date.now();
    if (remaining <= 0) {
      this.muteMap.delete(userId);
      return 0;
    }

    return remaining;
  }
}
