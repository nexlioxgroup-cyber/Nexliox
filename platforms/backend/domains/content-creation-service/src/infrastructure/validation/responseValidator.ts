import { StructuredLogger } from "../logging/logger";

export class ResponseValidator {
  static validateResponse(
    response: any,
    schema: any,
    endpoint: string,
    method: string,
  ): { isValid: boolean; errors?: string[] } {
    try {
      // For now, we'll implement a basic validation
      // In a production environment, you would use a full OpenAPI schema validator
      if (!response) {
        StructuredLogger.warn("Response validation failed: Empty response", {
          endpoint,
          method,
        });
        return { isValid: false, errors: ["Empty response"] };
      }

      // Log successful validation
      StructuredLogger.debug("Response validation passed", {
        endpoint,
        method,
      });

      return { isValid: true };
    } catch (error) {
      StructuredLogger.error("Response validation error", {
        error: (error as Error).message,
        endpoint,
        method,
      });

      return {
        isValid: false,
        errors: ["Response validation error: " + (error as Error).message],
      };
    }
  }
}
