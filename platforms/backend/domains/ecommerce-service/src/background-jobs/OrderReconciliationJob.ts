import { OrderService } from '../application/services/OrderService';
import { Order, OrderStatus } from '../domain/models/Order';
import { logInfo, logError } from '../infrastructure/observability/logger';
import { businessOperationDuration } from '../infrastructure/observability/metrics';

/**
 * Background job to reconcile orders and handle expired states
 */
export class OrderReconciliationJob {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Run the order reconciliation job
   */
  async run(): Promise<void> {
    const startTime = Date.now();
    
    try {
      logInfo('Starting order reconciliation job...');
      
      // Find orders that have been in 'placed' status for too long
      // and cancel them automatically
      const placedOrders = await this.orderService.getOrdersByStatus(OrderStatus.Placed);
      
      let cancelledCount = 0;
      const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      
      for (const order of placedOrders) {
        if (order.createdAt < cutoffTime) {
          try {
            await this.orderService.cancelOrder(order.id, 'AUTO_CANCELLED_TIMEOUT');
            cancelledCount++;
            logInfo(`Automatically cancelled order ${order.id} due to timeout`);
          } catch (error) {
            logError(`Failed to cancel order ${order.id}`, error as Error);
          }
        }
      }
      
      const duration = (Date.now() - startTime) / 1000;
      businessOperationDuration.labels({ operation_type: 'order_reconciliation' }).observe(duration);
      
      logInfo(`Order reconciliation job completed. Cancelled ${cancelledCount} orders.`, {
        durationSeconds: duration,
        cancelledCount
      });
    } catch (error) {
      const duration = (Date.now() - startTime) / 1000;
      logError('Order reconciliation job failed', error as Error, { durationSeconds: duration });
      throw error;
    }
  }

  /**
   * Schedule the job to run periodically
   * @param intervalMs The interval in milliseconds
   */
  schedule(intervalMs: number): NodeJS.Timeout {
    logInfo('Scheduling order reconciliation job', { intervalMs });
    
    return setInterval(() => {
      this.run().catch(error => {
        logError('Scheduled order reconciliation job failed', error as Error);
      });
    }, intervalMs);
  }
}