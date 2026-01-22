import { FastifyInstance, FastifyRequest } from 'fastify';
import { CoinEarningsService } from '../../application/services/CoinEarningsService';

interface GetCoinEarningsQuery {
  limit?: string;
  offset?: string;
}

interface EarnCoinsBody {
  userId: string;
  amount: number;
  reason: string;
  sourceType: string;
  sourceId?: string;
  metadata?: Record<string, any>;
}

export class CoinEarningsController {
  constructor(private coinEarningsService: CoinEarningsService) {}

  registerRoutes(app: FastifyInstance): void {
    // Get user's coin earnings
    app.get('/users/:userId/coins/earnings', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        const { limit, offset } = req.query as GetCoinEarningsQuery;
        
        const earnings = await this.coinEarningsService.getUserEarnings(
          userId,
          parseInt(limit || '50'),
          parseInt(offset || '0')
        );
        
        res.send({ earnings });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve coin earnings' });
      }
    });

    // Get user's coin balance
    app.get('/users/:userId/coins/balance', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        
        const balance = await this.coinEarningsService.getUserBalance(userId);
        
        if (!balance) {
          res.status(404).send({ error: 'User balance not found' });
          return;
        }
        
        res.send({ balance });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve coin balance' });
      }
    });

    // Get total earnings for user
    app.get('/users/:userId/coins/total-earnings', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        
        const totalEarnings = await this.coinEarningsService.getTotalEarnings(userId);
        
        res.send({ totalEarnings });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve total earnings' });
      }
    });

    // Get earnings by source type
    app.get('/users/:userId/coins/earnings-by-source/:sourceType', async (req, res) => {
      try {
        const { userId, sourceType } = req.params as { userId: string; sourceType: string };
        
        const earnings = await this.coinEarningsService.getEarningsBySource(userId, sourceType);
        
        res.send({ earnings });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve earnings by source' });
      }
    });

    // Manually award coins (admin endpoint)
    app.post('/admin/coins/award', async (req, res) => {
      try {
        const { userId, amount, reason, sourceType, sourceId, metadata } = req.body as EarnCoinsBody;
        
        const coinEarning = await this.coinEarningsService.earnCoins({
          userId,
          amount,
          reason,
          sourceType,
          sourceId,
          metadata
        });
        
        res.send({ coinEarning });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to award coins' });
      }
    });
  }
}