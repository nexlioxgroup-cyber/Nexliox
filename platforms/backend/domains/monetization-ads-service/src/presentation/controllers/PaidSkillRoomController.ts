import { FastifyInstance } from 'fastify';
import { PaidSkillRoomService } from '../../application/services/PaidSkillRoomService';

interface CreateSkillRoomBody {
  name: string;
  description?: string;
  priceInCoins: number;
  priceInInr: number;
  accessType: string;
  durationMinutes?: number;
}

interface PurchaseSkillRoomBody {
  userId: string;
  skillRoomId: string;
  purchaseType: string;
  paymentDetails?: Record<string, any>;
}

export class PaidSkillRoomController {
  constructor(private paidSkillRoomService: PaidSkillRoomService) {}

  registerRoutes(app: FastifyInstance): void {
    // Create a new skill room (admin endpoint)
    app.post('/admin/skill-rooms', async (req, res) => {
      try {
        const { name, description, priceInCoins, priceInInr, accessType, durationMinutes } = req.body as CreateSkillRoomBody;
        
        const skillRoom = await this.paidSkillRoomService.createSkillRoom(
          name, 
          description || '', 
          priceInCoins, 
          priceInInr, 
          accessType, 
          durationMinutes
        );
        
        res.send({ skillRoom });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to create skill room' });
      }
    });

    // Get all active skill rooms
    app.get('/skill-rooms', async (req, res) => {
      try {
        const skillRooms = await this.paidSkillRoomService.getActiveSkillRooms();
        
        res.send({ skillRooms });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve skill rooms' });
      }
    });

    // Get skill room by ID
    app.get('/skill-rooms/:skillRoomId', async (req, res) => {
      try {
        const { skillRoomId } = req.params as { skillRoomId: string };
        
        const skillRoom = await this.paidSkillRoomService.getSkillRoomById(skillRoomId);
        
        if (!skillRoom) {
          res.status(404).send({ error: 'Skill room not found' });
          return;
        }
        
        res.send({ skillRoom });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve skill room' });
      }
    });

    // Purchase skill room with coins
    app.post('/skill-rooms/:skillRoomId/purchase/coins', async (req, res) => {
      try {
        const { skillRoomId } = req.params as { skillRoomId: string };
        const { userId } = req.body as { userId: string };
        
        const userAccess = await this.paidSkillRoomService.purchaseSkillRoomWithCoins(userId, skillRoomId);
        
        res.send({ userAccess });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to purchase skill room with coins' });
      }
    });

    // Purchase skill room with INR
    app.post('/skill-rooms/:skillRoomId/purchase/inr', async (req, res) => {
      try {
        const { skillRoomId } = req.params as { skillRoomId: string };
        const { userId, paymentDetails } = req.body as { userId: string; paymentDetails?: Record<string, any> };
        
        const userAccess = await this.paidSkillRoomService.purchaseSkillRoomWithInr(userId, skillRoomId, paymentDetails);
        
        res.send({ userAccess });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to purchase skill room with INR' });
      }
    });

    // Get user's skill room access
    app.get('/users/:userId/skill-room-access', async (req, res) => {
      try {
        const { userId } = req.params as { userId: string };
        
        const userAccess = await this.paidSkillRoomService.getUserSkillRoomAccess(userId);
        
        res.send({ userAccess });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to retrieve user skill room access' });
      }
    });

    // Check if user has access to a specific skill room
    app.get('/users/:userId/skill-rooms/:skillRoomId/access', async (req, res) => {
      try {
        const { userId, skillRoomId } = req.params as { userId: string; skillRoomId: string };
        
        const hasAccess = await this.paidSkillRoomService.hasUserAccessToSkillRoom(userId, skillRoomId);
        
        res.send({ hasAccess });
      } catch (error) {
        req.log.error(error);
        res.status(500).send({ error: 'Failed to check user access to skill room' });
      }
    });
  }
}