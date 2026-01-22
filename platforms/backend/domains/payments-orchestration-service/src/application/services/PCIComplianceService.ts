import { PaymentIntentEntity } from '@domain/models/PaymentIntent';
import { LedgerService } from './LedgerService';
import { PaymentError, ValidationError, PaymentProcessingError } from '@application/errors/PaymentError';
import { createHmac } from 'crypto';
import { AuditLogRepository } from '@domain/repositories/AuditLogRepository';

export interface PCIComplianceConfig {
  encryptionKey: string;
  tokenizationEnabled: boolean;
  auditLoggingEnabled: boolean;
  maxRetries: number;
}

export class PCIComplianceService {
  private config: PCIComplianceConfig;
  private ledgerService: LedgerService;
  private auditLogRepository: AuditLogRepository | null;

  constructor(config: PCIComplianceConfig, ledgerService: LedgerService, auditLogRepository?: AuditLogRepository) {
    this.config = config;
    this.ledgerService = ledgerService;
    this.auditLogRepository = auditLogRepository || null;
  }

  /**
   * Sanitize sensitive payment data
   * @param data Payment data to sanitize
   * @returns Sanitized data with sensitive fields masked
   */
  sanitizePaymentData(data: any): any {
    const sanitized = { ...data };
    
    // Mask sensitive fields
    if (sanitized.methodToken) {
      sanitized.methodToken = this.maskToken(sanitized.methodToken);
    }
    
    if (sanitized.cardNumber) {
      sanitized.cardNumber = this.maskCardNumber(sanitized.cardNumber);
    }
    
    if (sanitized.cvv) {
      sanitized.cvv = '***';
    }
    
    return sanitized;
  }

  /**
   * Validate payment data according to PCI DSS requirements
   * @param data Payment data to validate
   * @throws ValidationError if validation fails
   */
  validatePaymentData(data: any): void {
    // Validate amount
    if (typeof data.amount !== 'number' || data.amount <= 0) {
      throw new ValidationError('Amount must be a positive number');
    }
    
    // Validate currency
    if (!data.currency || typeof data.currency !== 'string' || data.currency.length !== 3) {
      throw new ValidationError('Currency must be a 3-letter ISO code');
    }
    
    // Validate method token if provided
    if (data.methodToken && typeof data.methodToken !== 'string') {
      throw new ValidationError('Method token must be a string');
    }
    
    // Additional PCI-specific validations can be added here
  }

  /**
   * Create a secure audit log entry for payment processing
   * @param action The action being performed
   * @param userId The user ID
   * @param data Associated data
   * @param ipAddress IP address of the request
   */
  async createAuditLog(action: string, userId: string, data: any, ipAddress?: string): Promise<void> {
    if (!this.config.auditLoggingEnabled) {
      return;
    }
    
    try {
      const sanitizedData = this.sanitizePaymentData(data);
      
      // In a real implementation, this would write to a secure audit log
      console.log('PCI Audit Log:', {
        timestamp: new Date().toISOString(),
        action,
        userId,
        data: sanitizedData,
        ipAddress,
        userAgent: (data as any).userAgent
      });
    } catch (error) {
      console.error('Failed to create PCI audit log:', error);
    }
  }

  /**
   * Tokenize sensitive payment data
   * @param data Payment data to tokenize
   * @returns Tokenized data
   */
  tokenizePaymentData(data: any): any {
    if (!this.config.tokenizationEnabled) {
      return data;
    }
    
    const tokenized = { ...data };
    
    // Create tokens for sensitive fields
    if (tokenized.methodToken) {
      tokenized.methodToken = this.createToken(tokenized.methodToken);
    }
    
    return tokenized;
  }

  /**
   * Encrypt sensitive data
   * @param data Data to encrypt
   * @returns Encrypted data
   */
  encryptData(data: string): string {
    try {
      const hmac = createHmac('sha256', this.config.encryptionKey);
      hmac.update(data);
      return hmac.digest('hex');
    } catch (error) {
      throw new PaymentProcessingError('Failed to encrypt sensitive data');
    }
  }

  /**
   * Mask a payment token
   * @param token Token to mask
   * @returns Masked token
   */
  private maskToken(token: string): string {
    if (token.length <= 8) {
      return '*'.repeat(token.length);
    }
    return token.substring(0, 4) + '*'.repeat(token.length - 8) + token.substring(token.length - 4);
  }

  /**
   * Mask a card number
   * @param cardNumber Card number to mask
   * @returns Masked card number
   */
  private maskCardNumber(cardNumber: string): string {
    // Remove spaces and dashes
    const cleaned = cardNumber.replace(/[\s-]/g, '');
    if (cleaned.length <= 4) {
      return '*'.repeat(cleaned.length);
    }
    return '*'.repeat(cleaned.length - 4) + cleaned.substring(cleaned.length - 4);
  }

  /**
   * Create a token for sensitive data
   * @param data Data to tokenize
   * @returns Token
   */
  private createToken(data: string): string {
    try {
      const hmac = createHmac('sha256', this.config.encryptionKey);
      hmac.update(data + Date.now().toString());
      return `tok_${hmac.digest('hex').substring(0, 32)}`;
    } catch (error) {
      throw new PaymentProcessingError('Failed to create token for sensitive data');
    }
  }

  /**
   * Clean up old audit logs
   * @param retentionDays Number of days to retain audit logs
   * @returns Number of deleted audit logs
   */
  async cleanupAuditLogs(retentionDays: number): Promise<number> {
    if (!this.auditLogRepository) {
      console.warn('Audit log repository not available for cleanup');
      return 0;
    }

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
      
      const deletedCount = await this.auditLogRepository.deleteOlderThan(cutoffDate);
      console.log(`Cleaned up ${deletedCount} audit logs older than ${retentionDays} days`);
      
      return deletedCount;
    } catch (error) {
      console.error('Failed to clean up audit logs:', error);
      throw error;
    }
  }
}