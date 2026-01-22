export class DoNotDisturbService {
  /**
   * Check if the current time is within a user's DND window
   * @param userId The user ID
   * @param dndWindows Array of DND windows (start and end times)
   * @returns True if currently in DND window, false otherwise
   */
  isWithinDNDWindow(
    userId: string,
    dndWindows: Array<{ start: string; end: string }> // Times in HH:MM format
  ): boolean {
    // If no DND windows are specified, user is not in DND mode
    if (!dndWindows || dndWindows.length === 0) {
      return false;
    }
    
    // Get current time in HH:MM format
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Check if current time is within any DND window
    for (const window of dndWindows) {
      if (this.isTimeWithinWindow(currentTime, window.start, window.end)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Check if a specific time is within a time window
   * @param time The time to check (HH:MM format)
   * @param startTime The start time of the window (HH:MM format)
   * @param endTime The end time of the window (HH:MM format)
   * @returns True if time is within window, false otherwise
   */
  private isTimeWithinWindow(time: string, startTime: string, endTime: string): boolean {
    // Handle overnight windows (e.g., 22:00 to 08:00)
    if (startTime > endTime) {
      // Time is within window if it's after start time OR before end time
      return time >= startTime || time <= endTime;
    } else {
      // Time is within window if it's between start and end times
      return time >= startTime && time <= endTime;
    }
  }

  /**
   * Get the next DND window for a user
   * @param userId The user ID
   * @param dndWindows Array of DND windows
   * @returns The next DND window or null if none
   */
  getNextDNDWindow(
    userId: string,
    dndWindows: Array<{ start: string; end: string }>
  ): { start: string; end: string } | null {
    if (!dndWindows || dndWindows.length === 0) {
      return null;
    }
    
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Sort windows by start time
    const sortedWindows = [...dndWindows].sort((a, b) => a.start.localeCompare(b.start));
    
    // Find the next window
    for (const window of sortedWindows) {
      // If window starts after current time, this is the next window
      if (window.start > currentTime) {
        return window;
      }
    }
    
    // If no window starts after current time, the first window tomorrow is next
    return sortedWindows[0];
  }

  /**
   * Check if a notification should be delayed due to DND
   * @param userId The user ID
   * @param dndWindows Array of DND windows
   * @param delayPreference User's preference for handling DND notifications
   * @returns Object with shouldDelay flag and delayUntil time if applicable
   */
  shouldDelayNotification(
    userId: string,
    dndWindows: Array<{ start: string; end: string }>,
    delayPreference: 'next_available' | 'batch' | 'discard' = 'next_available'
  ): { shouldDelay: boolean; delayUntil?: Date } {
    const isDND = this.isWithinDNDWindow(userId, dndWindows);
    
    if (!isDND) {
      return { shouldDelay: false };
    }
    
    // If user wants to discard notifications during DND
    if (delayPreference === 'discard') {
      return { shouldDelay: true };
    }
    
    // Calculate when to send the notification
    const nextWindow = this.getNextDNDWindow(userId, dndWindows);
    
    if (!nextWindow) {
      return { shouldDelay: false };
    }
    
    // Calculate the end of the current DND window
    const now = new Date();
    const [endHour, endMinute] = nextWindow.start.split(':').map(Number);
    const delayUntil = new Date(now);
    delayUntil.setHours(endHour, endMinute, 0, 0);
    
    // If the end time is earlier than now (overnight window), add one day
    if (delayUntil < now) {
      delayUntil.setDate(delayUntil.getDate() + 1);
    }
    
    return { shouldDelay: true, delayUntil };
  }
}