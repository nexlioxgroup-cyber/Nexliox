import { FastifyInstance } from 'fastify';
import { PayoutService } from '../../application/services/PayoutService';

interface RequestPayoutBody {
  userId: string;
  amount: number;
  payoutMethod: string;
  payoutMethodDetails?: Record<string, any>;
}

interface ProcessPayoutParams {
  payoutId: string;
}

interface CompletePayoutBody {
  transactionId?: string;
}

export class PayoutController {
  constructor(private payoutService: PayoutService) {}

  registerRoutes(app: FastifyInstance): void {
    // Request a payout
    app.post('/payouts/request', async (req, res) => {
      try {
        const { userId, amount, payoutMethod, payoutMethodDetails } = req.body as RequestPayoutBody;
        
        const payout = await this.payoutService.requestPayout(userId, amount, payoutMethod, payoutMethodDetails);
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to request payout' });
      }
    });

    // Get payout by ID
    app.get('/payouts/:payoutId', async (req, res) => {
      try {
        const { payoutId } = req.params as ProcessPayoutParams;
        
        const payout = await this.payoutService.getPayoutById(payoutId);
        
        if (!payout) {
          res.status(404).send({ error: 'Payout not found' });
          return;
        }
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve payout' });
      }
    });

    // Get user's payouts
    app.get('/users/:userId/payouts', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        
        const payouts = await this.payoutService.getUserPayouts(userId);
        
        res.send({ payouts });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve user payouts' });
      }
    });

    // Process a payout (admin endpoint)
    app.post('/admin/payouts/:payoutId/process', async (req, res) => {
      try {
        const { payoutId } = req.params as ProcessPayoutParams;
        
        const payout = await this.payoutService.processPayout(payoutId);
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to process payout' });
      }
    });

    // Complete a payout (admin endpoint)
    app.post('/admin/payouts/:payoutId/complete', async (req, res) => {
      try {
        const { payoutId } = req.params as ProcessPayoutParams;
        const { transactionId } = req.body as CompletePayoutBody;
        
        const payout = await this.payoutService.completePayout(payoutId, transactionId);
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to complete payout' });
      }
    });

    // Fail a payout (admin endpoint)
    app.post('/admin/payouts/:payoutId/fail', async (req, res) => {
      try {
        const { payoutId } = req.params as ProcessPayoutParams;
        const { failureReason } = req.body as { failureReason?: string };
        
        const payout = await this.payoutService.failPayout(payoutId, failureReason);
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to fail payout' });
      }
    });

    // Cancel a payout (admin endpoint)
    app.post('/admin/payouts/:payoutId/cancel', async (req, res) => {
      try {
        const { payoutId } = req.params as ProcessPayoutParams;
        
        const payout = await this.payoutService.cancelPayout(payoutId);
        
        res.send({ payout });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to cancel payout' });
      }
    });
  }
}