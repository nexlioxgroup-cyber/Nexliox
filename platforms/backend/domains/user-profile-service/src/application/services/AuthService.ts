export interface AuthService {
  /**
   * Verify if a user has provided additional authentication for sensitive operations
   * @param userId The user ID
   * @param token The authentication token
   * @returns True if the user is authenticated for sensitive operations, false otherwise
   */
  verifySensitiveOperationAuth(userId: string, token: string): Promise<boolean>;
  
  /**
   * Request step-up authentication for a user
   * @param userId The user ID
   * @returns A challenge token that must be verified
   */
  requestStepUpAuth(userId: string): Promise<string>;
}