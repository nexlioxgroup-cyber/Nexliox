import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  payerId: string;
  status: "pending" | "authorized" | "captured" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentIntentRequest {
  amount: number;
  currency: string;
  payerId: string;
  methodToken: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface RefundPaymentRequest {
  paymentIntentId: string;
  amount: number;
  reason?: string;
}

export class PaymentsServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_PAYMENTS_SERVICE_URL;
    // Remove the fallback to placeholder value
    this.apiKey = config.NEXLIOX_PAYMENTS_SERVICE_API_KEY;
  }

  async createPaymentIntent(
    request: CreatePaymentIntentRequest,
  ): Promise<PaymentIntent> {
    try {
      const response = await axios.post<PaymentIntent>(
        `${this.baseUrl}/payments/intent`,
        request,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 5000, // 5 second timeout
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `Error creating payment intent for payerId: ${request.payerId}`,
        { error },
      );
      throw error;
    }
  }

  async refundPayment(request: RefundPaymentRequest): Promise<PaymentIntent> {
    try {
      const response = await axios.post<PaymentIntent>(
        `${this.baseUrl}/payments/refund`,
        request,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 5000, // 5 second timeout
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `Error refunding payment intent: ${request.paymentIntentId}`,
        { error },
      );
      throw error;
    }
  }

  async isServiceAvailable(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/health`, {
        timeout: 3000, // 3 second timeout
      });
      return response.status === 200;
    } catch (error) {
      logger.warn("Payments Orchestration Service is not available", { error });
      return false;
    }
  }
}