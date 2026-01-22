import { PaymentService } from '../../src/application/services/PaymentService';
import { PaymentIntentEntity } from '../../src/domain/models/PaymentIntent';
import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';

describe('PaymentService', () => {
  let paymentService: PaymentService;
  let mockPCIComplianceService: jest.Mocked<PCIComplianceService>;

  beforeEach(() => {
    // Create a mock PCI compliance service
    mockPCIComplianceService = {
      validatePaymentData: jest.fn(),
      createAuditLog: jest.fn(),
      tokenizePaymentData: jest.fn().mockImplementation((data) => data),
      sanitizePaymentData: jest.fn(),
      encryptData: jest.fn(),
      decryptData: jest.fn(),
      generateHash: jest.fn(),
      logAccess: jest.fn(),
      cleanupAuditLogs: jest.fn(),
    } as any;

    paymentService = new PaymentService(mockPCIComplianceService);
  });

  describe('PaymentIntentEntity', () => {
    describe('create', () => {
      it('should create a new payment intent entity', () => {
        const paymentIntent = PaymentIntentEntity.create(
          'pm_test',
          'user_123',
          1000,
          'usd'
        );
        
        expect(paymentIntent).toBeInstanceOf(PaymentIntentEntity);
        expect(paymentIntent.methodToken).toBe('pm_test');
        expect(paymentIntent.payerId).toBe('user_123');
        expect(paymentIntent.amount).toBe(1000);
        expect(paymentIntent.currency).toBe('usd');
        expect(paymentIntent.status).toBe('pending');
        expect(paymentIntent.id).toBeDefined();
        expect(paymentIntent.createdAt).toBeInstanceOf(Date);
        expect(paymentIntent.updatedAt).toBeInstanceOf(Date);
      });
    });

    describe('authorize', () => {
      it('should authorize a pending payment intent', () => {
        const paymentIntent = PaymentIntentEntity.create(
          'pm_test',
          'user_123',
          1000,
          'usd'
        );
        
        paymentIntent.authorize();
        
        expect(paymentIntent.status).toBe('authorized');
      });

      it('should throw an error when authorizing a non-pending payment intent', () => {
        const paymentIntent = PaymentIntentEntity.create(
          'pm_test',
          'user_123',
          1000,
          'usd'
        );
        
        paymentIntent.authorize();
        
        expect(() => {
          paymentIntent.authorize();
        }).toThrow('Payment intent must be in pending status to authorize');
      });
    });

    describe('capture', () => {
      it('should capture an authorized payment intent', () => {
        const paymentIntent = PaymentIntentEntity.create(
          'pm_test',
          'user_123',
          1000,
          'usd'
        );
        
        paymentIntent.authorize();
        paymentIntent.capture();
        
        expect(paymentIntent.status).toBe('captured');
      });

      it('should throw an error when capturing a non-authorized payment intent', () => {
        const paymentIntent = PaymentIntentEntity.create(
          'pm_test',
          'user_123',
          1000,
          'usd'
        );
        
        expect(() => {
          paymentIntent.capture();
        }).toThrow('Payment intent must be authorized to capture');
      });
    });
  });
});