import { PaymentIntentEntity } from '@domain/models/PaymentIntent';
import { LedgerService } from './LedgerService';
import { PaymentError, ValidationError, PaymentProcessingError } from '@application/errors/PaymentError';
import { createHmac, createHash } from 'crypto';
import { AuditLogRepository } from '@domain/repositories/AuditLogRepository';
import { CryptoService } from './CryptoService';

export interface EnhancedPCIComplianceConfig {
  encryptionKey: string;
  tokenizationEnabled: boolean;
  auditLoggingEnabled: boolean;
  maxRetries: number;
  // New PCI DSS compliance settings
  dataRetentionDays: number;
  accessLoggingEnabled: boolean;
  encryptionAtRestEnabled: boolean;
}

export interface AccessLogEntry {
  userId: string;
  action: string;
  resource: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  sessionId?: string;
}

export class EnhancedPCIComplianceService {
  private config: EnhancedPCIComplianceConfig;
  private ledgerService: LedgerService;
  private auditLogRepository: AuditLogRepository | null;
  private cryptoService: CryptoService | null;
  private accessLog: AccessLogEntry[] = [];

  constructor(
    config: EnhancedPCIComplianceConfig, 
    ledgerService: LedgerService, 
    auditLogRepository?: AuditLogRepository,
    cryptoService?: CryptoService
  ) {
    this.config = config;
    this.ledgerService = ledgerService;
    this.auditLogRepository = auditLogRepository || null;
    this.cryptoService = cryptoService || null;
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
    
    // Mask any other sensitive fields
    if (sanitized.accountNumber) {
      sanitized.accountNumber = this.maskAccountNumber(sanitized.accountNumber);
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
   * @param userAgent User agent of the request
   */
  async createAuditLog(
    action: string, 
    userId: string, 
    data: any, 
    ipAddress?: string,
    userAgent?: string,
    sessionId?: string
  ): Promise<void> {
    if (!this.config.auditLoggingEnabled) {
      return;
    }
    
    try {
      const sanitizedData = this.sanitizePaymentData(data);
      
      // Create audit log entry
      const auditLogEntry = {
        id: this.generateId(),
        action,
        userId,
        data: sanitizedData,
        ipAddress,
        userAgent,
        sessionId,
        timestamp: new Date()
      };
      
      // In a real implementation, this would write to a secure audit log
      console.log('PCI Audit Log:', auditLogEntry);
      
      // Also save to repository if available
      if (this.auditLogRepository) {
        // This would be implemented in a real system
        // await this.auditLogRepository.save(auditLogEntry);
      }
    } catch (error) {
      console.error('Failed to create PCI audit log:', error);
    }
  }

  /**
   * Create an access log entry for tracking user access to cardholder data
   * @param userId The user ID
   * @param action The action being performed
   * @param resource The resource being accessed
   * @param ipAddress IP address of the request
   * @param userAgent User agent of the request
   * @param sessionId Session ID
   */
  async logAccess(
    userId: string,
    action: string,
    resource: string,
    ipAddress?: string,
    userAgent?: string,
    sessionId?: string
  ): Promise<void> {
    if (!this.config.accessLoggingEnabled) {
      return;
    }
    
    try {
      const accessLogEntry: AccessLogEntry = {
        userId,
        action,
        resource,
        ipAddress,
        userAgent,
        sessionId,
        timestamp: new Date()
      };
      
      // Add to in-memory log (in a real system, this would go to a secure log store)
      this.accessLog.push(accessLogEntry);
      
      // Also log to console for visibility
      console.log('PCI Access Log:', accessLogEntry);
    } catch (error) {
      console.error('Failed to create PCI access log:', error);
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
    
    if (tokenized.cardNumber) {
      tokenized.cardNumberToken = this.createToken(tokenized.cardNumber);
      delete tokenized.cardNumber; // Remove actual card number
    }
    
    return tokenized;
  }

  /**
   * Encrypt sensitive data at rest
   * @param data Data to encrypt
   * @returns Encrypted data
   */
  async encryptDataAtRest(data: string): Promise<string> {
    if (!this.config.encryptionAtRestEnabled || !this.cryptoService) {
      // Fallback to HMAC if crypto service not available
      return this.encryptData(data);
    }
    
    try {
      return await this.cryptoService.encrypt(data);
    } catch (error) {
      throw new PaymentProcessingError('Failed to encrypt sensitive data at rest');
    }
  }

  /**
   * Decrypt sensitive data
   * @param encryptedData Encrypted data to decrypt
   * @returns Decrypted data
   */
  async decryptData(encryptedData: string): Promise<string> {
    if (!this.config.encryptionAtRestEnabled || !this.cryptoService) {
      throw new PaymentProcessingError('Decryption not supported without crypto service');
    }
    
    try {
      return await this.cryptoService.decrypt(encryptedData);
    } catch (error) {
      throw new PaymentProcessingError('Failed to decrypt sensitive data');
    }
  }

  /**
   * Encrypt sensitive data (HMAC - for data integrity, not confidentiality)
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
   * Generate secure hash for data integrity verification
   * @param data Data to hash
   * @returns Hash of the data
   */
  generateHash(data: string): string {
    return createHash('sha256').update(data).digest('hex');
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
   * Mask an account number
   * @param accountNumber Account number to mask
   * @returns Masked account number
   */
  private maskAccountNumber(accountNumber: string): string {
    // Remove spaces and dashes
    const cleaned = accountNumber.replace(/[\s-]/g, '');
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
   * Clean up old audit logs based on retention policy
   * @param retentionDays Number of days to retain audit logs (defaults to config value)
   * @returns Number of deleted audit logs
   */
  async cleanupAuditLogs(retentionDays?: number): Promise<number> {
    const days = retentionDays || this.config.dataRetentionDays;
    
    if (!this.auditLogRepository) {
      console.warn('Audit log repository not available for cleanup');
      return 0;
    }

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const deletedCount = await this.auditLogRepository.deleteOlderThan(cutoffDate);
      console.log(`Cleaned up ${deletedCount} audit logs older than ${days} days`);
      
      return deletedCount;
    } catch (error) {
      console.error('Failed to clean up audit logs:', error);
      throw error;
    }
  }

  /**
   * Get access logs for a specific user
   * @param userId User ID to filter logs
   * @param days Number of days to look back
   * @returns Access logs for the user
   */
  getAccessLogsForUser(userId: string, days: number = 30): AccessLogEntry[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return this.accessLog.filter(log => 
      log.userId === userId && log.timestamp >= cutoffDate
    );
  }

  /**
   * Generate a unique ID
   * @returns Unique ID
   */
  private generateId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}