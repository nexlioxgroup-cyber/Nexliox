import { PaymentIntentEntity } from '@domain/models/PaymentIntent';
import { v4 as uuidv4 } from 'uuid';
import Stripe from 'stripe';
import { getConfig } from '@bootstrap/config';
import { PCIComplianceService } from './PCIComplianceService';
import { PaymentError, ValidationError, PaymentProcessingError } from '@application/errors/PaymentError';

export interface CreatePaymentIntentRequest {
  amount: number;
  currency: string;
  payerId: string;
  methodToken: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface CapturePaymentIntentRequest {
  paymentIntentId: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface RefundPaymentRequest {
  paymentIntentId: string;
  amount: number;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
}

export class PaymentService {
  private stripe: Stripe;
  private pciComplianceService: PCIComplianceService;

  constructor(pciComplianceService: PCIComplianceService) {
    const config = getConfig();
    this.stripe = new Stripe(config.stripeSecretKey, {
      apiVersion: '2023-10-16',
    });
    this.pciComplianceService = pciComplianceService;
  }

  async createPaymentIntent(request: CreatePaymentIntentRequest): Promise<PaymentIntentEntity> {
    try {
      // Validate payment data
      this.pciComplianceService.validatePaymentData(request);
      
      // Create audit log
      await this.pciComplianceService.createAuditLog(
        'CREATE_PAYMENT_INTENT',
        request.payerId,
        request,
        request.ipAddress
      );
      
      // Tokenize sensitive data
      const tokenizedRequest = this.pciComplianceService.tokenizePaymentData(request);
      
      // Create payment intent in Stripe
      const stripePaymentIntent = await this.stripe.paymentIntents.create({
        amount: request.amount,
        currency: request.currency,
        payment_method: request.methodToken,
        confirm: true,
        return_url: 'https://nexliox.com/return',
      });

      // Create our payment intent entity
      const paymentIntent = PaymentIntentEntity.create(
        tokenizedRequest.methodToken,
        request.payerId,
        request.amount,
        request.currency
      );

      // Update status based on Stripe response
      if (stripePaymentIntent.status === 'succeeded') {
        paymentIntent.capture();
      } else if (stripePaymentIntent.status === 'requires_action') {
        paymentIntent.authorize();
      } else if (stripePaymentIntent.status === 'requires_payment_method') {
        paymentIntent.fail();
      }

      return paymentIntent;
    } catch (error) {
      // Create audit log for failed payment
      await this.pciComplianceService.createAuditLog(
        'CREATE_PAYMENT_INTENT_FAILED',
        request.payerId,
        { ...request, error: (error as Error).message },
        request.ipAddress
      );
      
      if (error instanceof PaymentError) {
        throw error;
      }
      
      throw new PaymentProcessingError(`Failed to create payment intent: ${error}`);
    }
  }

  async capturePaymentIntent(request: CapturePaymentIntentRequest): Promise<PaymentIntentEntity> {
    try {
      // Validate request
      if (!request.paymentIntentId) {
        throw new ValidationError('Payment intent ID is required');
      }
      
      // Create audit log
      await this.pciComplianceService.createAuditLog(
        'CAPTURE_PAYMENT_INTENT',
        'unknown', // In a real implementation, we would get the user ID from the payment intent
        request,
        request.ipAddress
      );
      
      // In a real implementation, we would capture the payment in Stripe
      // For now, we'll just create a mock payment intent and capture it
      
      // This is a simplified implementation - in reality, we would retrieve
      // the existing payment intent from our database and update it
      
      const paymentIntent = PaymentIntentEntity.create(
        'pm_mock',
        'user_123',
        1000, // $10.00
        'usd'
      );
      
      paymentIntent.authorize();
      paymentIntent.capture();
      
      return paymentIntent;
    } catch (error) {
      // Create audit log for failed capture
      await this.pciComplianceService.createAuditLog(
        'CAPTURE_PAYMENT_INTENT_FAILED',
        'unknown',
        { ...request, error: (error as Error).message },
        request.ipAddress
      );
      
      if (error instanceof PaymentError) {
        throw error;
      }
      
      throw new PaymentProcessingError(`Failed to capture payment intent: ${error}`);
    }
  }

  async refundPayment(request: RefundPaymentRequest): Promise<any> {
    try {
      // Validate request
      if (!request.paymentIntentId) {
        throw new ValidationError('Payment intent ID is required');
      }
      
      if (typeof request.amount !== 'number' || request.amount <= 0) {
        throw new ValidationError('Amount must be a positive number');
      }
      
      // Create audit log
      await this.pciComplianceService.createAuditLog(
        'REFUND_PAYMENT',
        'unknown', // In a real implementation, we would get the user ID from the payment intent
        request,
        request.ipAddress
      );
      
      // Create refund in Stripe
      const refund = await this.stripe.refunds.create({
        payment_intent: request.paymentIntentId,
        amount: request.amount,
        reason: request.reason as any,
      });

      const refundResponse = {
        id: refund.id,
        status: refund.status,
        amount: refund.amount,
        currency: refund.currency,
      };
      
      // Create audit log for successful refund
      await this.pciComplianceService.createAuditLog(
        'REFUND_PAYMENT_SUCCESS',
        'unknown',
        { ...request, refund: refundResponse },
        request.ipAddress
      );
      
      return refundResponse;
    } catch (error) {
      // Create audit log for failed refund
      await this.pciComplianceService.createAuditLog(
        'REFUND_PAYMENT_FAILED',
        'unknown',
        { ...request, error: (error as Error).message },
        request.ipAddress
      );
      
      if (error instanceof PaymentError) {
        throw error;
      }
      
      throw new PaymentProcessingError(`Failed to refund payment: ${error}`);
    }
  }
}