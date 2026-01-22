import { SearchIndex } from '@domain/models/SearchIndex';

/**
 * Privacy filter to exclude content based on privacy settings
 */
export class PrivacyFilter {
  /**
   * Filter search results based on privacy settings
   * @param results Search results to filter
   * @param userId ID of the requesting user
   * @returns Filtered search results
   */
  static filterResults(results: SearchIndex[], userId?: string): SearchIndex[] {
    return results.filter(result => {
      // If user is not logged in, only show public content
      if (!userId) {
        return result.privacyFlags.searchVisibility === true;
      }
      
      // If user is logged in, apply privacy rules
      // This is a simplified implementation - in reality, this would be more complex
      return result.privacyFlags.searchVisibility === true;
    });
  }

  /**
   * Check if content should be indexed based on privacy settings
   * @param content Content to check
   * @returns True if content should be indexed, false otherwise
   */
  static shouldIndexContent(content: any): boolean {
    // Respect the search_visibility flag
    return content.privacyFlags?.searchVisibility !== false;
  }

  /**
   * Sanitize search results to remove sensitive information
   * @param results Search results to sanitize
   * @returns Sanitized search results
   */
  static sanitizeResults(results: SearchIndex[]): SearchIndex[] {
    return results.map(result => {
      // Remove sensitive fields
      const sanitized = { ...result };
      
      // Remove internal fields that shouldn't be exposed
      delete (sanitized as any).internalId;
      delete (sanitized as any).privateMetadata;
      
      return sanitized;
    });
  }
}