import { FastifyInstance } from 'fastify';
import { FeatureUnlockQuestService } from '../../application/services/FeatureUnlockQuestService';

interface CreateQuestBody {
  questName: string;
  description?: string;
  rewardType: string;
  rewardValue: string;
  requiredActions: Record<string, any>;
}

interface UpdateQuestProgressBody {
  userId: string;
  progressUpdate: Record<string, any>;
}

export class FeatureUnlockQuestController {
  constructor(private featureUnlockQuestService: FeatureUnlockQuestService) {}

  registerRoutes(app: FastifyInstance): void {
    // Create a new quest (admin endpoint)
    app.post('/admin/quests', async (req, res) => {
      try {
        const { questName, description, rewardType, rewardValue, requiredActions } = req.body as CreateQuestBody;
        
        const quest = await this.featureUnlockQuestService.createQuest(
          questName,
          description || '',
          rewardType,
          rewardValue,
          requiredActions
        );
        
        res.send({ quest });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to create quest' });
      }
    });

    // Get all active quests
    app.get('/quests', async (req, res) => {
      try {
        const quests = await this.featureUnlockQuestService.getActiveQuests();
        
        res.send({ quests });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve quests' });
      }
    });

    // Get quest by ID
    app.get('/quests/:questId', async (req, res) => {
      try {
        const { questId } = req.params as { questId: string };
        
        const quest = await this.featureUnlockQuestService.getQuestById(questId);
        
        if (!quest) {
          res.status(404).send({ error: 'Quest not found' });
          return;
        }
        
        res.send({ quest });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve quest' });
      }
    });

    // Start a quest for a user
    app.post('/quests/:questId/start', async (req, res) => {
      try {
        const { questId } = req.params as { questId: string };
        const { userId } = req.body as { userId: string };
        
        const progress = await this.featureUnlockQuestService.startQuest(userId, questId);
        
        res.send({ progress });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to start quest' });
      }
    });

    // Update quest progress for a user
    app.post('/quests/:questId/progress', async (req, res) => {
      try {
        const { questId } = req.params as { questId: string };
        const { userId, progressUpdate } = req.body as UpdateQuestProgressBody;
        
        const progress = await this.featureUnlockQuestService.updateQuestProgress(userId, questId, progressUpdate);
        
        res.send({ progress });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to update quest progress' });
      }
    });

    // Complete a quest for a user
    app.post('/quests/:questId/complete', async (req, res) => {
      try {
        const { questId } = req.params as { questId: string };
        const { userId } = req.body as { userId: string };
        
        const progress = await this.featureUnlockQuestService.completeQuest(userId, questId);
        
        res.send({ progress });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to complete quest' });
      }
    });

    // Get user's quest progress
    app.get('/users/:userId/quests/progress', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        
        const progress = await this.featureUnlockQuestService.getUserQuestProgress(userId);
        
        res.send({ progress });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve user quest progress' });
      }
    });

    // Claim reward for completed quest
    app.post('/quests/:questId/claim-reward', async (req, res) => {
      try {
        const { questId } = req.params as { questId: string };
        const { userId } = req.body as { userId: string };
        
        const result = await this.featureUnlockQuestService.claimQuestReward(userId, questId);
        
        res.send(result);
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to claim quest reward' });
      }
    });

    // Check if user has completed a quest
    app.get('/users/:userId/quests/:questId/completed', async (req, res) => {
      try {
        const { userId, questId } = req.params as { userId: string; questId: string };
        
        const isCompleted = await this.featureUnlockQuestService.hasUserCompletedQuest(userId, questId);
        
        res.send({ isCompleted });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to check if quest is completed' });
      }
    });
  }
}