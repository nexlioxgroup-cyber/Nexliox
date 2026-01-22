import { DisputeController } from '../../src/presentation/controllers/DisputeController';
import { Dispute } from '../../src/domain/models/Dispute';

describe('DisputeController', () => {
  let disputeController: DisputeController;
  let mockDisputeService: any;
  let mockServer: any;

  beforeEach(() => {
    // Create mock dispute service
    mockDisputeService = {
      createDispute: jest.fn(),
      resolveDispute: jest.fn(),
      winDispute: jest.fn(),
      loseDispute: jest.fn(),
      rejectDispute: jest.fn(),
      getDisputeById: jest.fn(),
      getDisputesByPaymentIntentId: jest.fn(),
    };

    // Create mock server
    mockServer = {
      post: jest.fn(),
      put: jest.fn(),
      get: jest.fn(),
    };

    // Create dispute controller with mock service
    disputeController = new DisputeController(mockDisputeService);
  });

  describe('registerRoutes', () => {
    it('should register all dispute routes', async () => {
      await disputeController.registerRoutes(mockServer);

      expect(mockServer.post).toHaveBeenCalledWith('/disputes', expect.any(Function));
      expect(mockServer.put).toHaveBeenCalledWith('/disputes/:disputeId/resolve', expect.any(Function));
      expect(mockServer.put).toHaveBeenCalledWith('/disputes/:disputeId/win', expect.any(Function));
      expect(mockServer.put).toHaveBeenCalledWith('/disputes/:disputeId/lose', expect.any(Function));
      expect(mockServer.put).toHaveBeenCalledWith('/disputes/:disputeId/reject', expect.any(Function));
      expect(mockServer.get).toHaveBeenCalledWith('/disputes/:disputeId', expect.any(Function));
      expect(mockServer.get).toHaveBeenCalledWith('/disputes/payment-intent/:paymentIntentId', expect.any(Function));
    });
  });

  describe('POST /disputes', () => {
    it('should create a dispute', async () => {
      const mockRequest = {
        body: {
          paymentIntentId: 'pi_123',
          reason: 'product_not_received',
          evidence: 'Product was never delivered',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute creation
      const createdDispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        evidence: 'Product was never delivered',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.createDispute.mockResolvedValueOnce(createdDispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for POST /disputes
      const postHandler = mockServer.post.mock.calls[0][1];

      await postHandler(mockRequest, mockReply);

      expect(mockDisputeService.createDispute).toHaveBeenCalledWith(
        'pi_123',
        'product_not_received',
        'Product was never delivered'
      );
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith(createdDispute);
    });

    it('should handle dispute creation errors', async () => {
      const mockRequest = {
        body: {
          paymentIntentId: 'pi_123',
          reason: 'product_not_received',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute creation
      const error = new Error('Payment intent not found');
      mockDisputeService.createDispute.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for POST /disputes
      const postHandler = mockServer.post.mock.calls[0][1];

      await postHandler(mockRequest, mockReply);

      expect(mockDisputeService.createDispute).toHaveBeenCalledWith(
        'pi_123',
        'product_not_received',
        undefined
      );
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to create dispute',
        details: error.message,
      });
    });
  });

  describe('PUT /disputes/:disputeId/resolve', () => {
    it('should resolve a dispute', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
        body: {
          resolution: 'Refund issued to customer',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute resolution
      const resolvedDispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'resolved',
        reason: 'product_not_received',
        resolution: 'Refund issued to customer',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.resolveDispute.mockResolvedValueOnce(resolvedDispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/resolve
      const putHandler = mockServer.put.mock.calls[0][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.resolveDispute).toHaveBeenCalledWith(
        'dp_123',
        'Refund issued to customer'
      );
      expect(mockReply.send).toHaveBeenCalledWith(resolvedDispute);
    });

    it('should handle dispute resolution errors', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
        body: {
          resolution: 'Refund issued to customer',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute resolution
      const error = new Error('Dispute not found');
      mockDisputeService.resolveDispute.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/resolve
      const putHandler = mockServer.put.mock.calls[0][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.resolveDispute).toHaveBeenCalledWith(
        'dp_123',
        'Refund issued to customer'
      );
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to resolve dispute',
        details: error.message,
      });
    });
  });

  describe('PUT /disputes/:disputeId/win', () => {
    it('should win a dispute', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute win
      const wonDispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'won',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.winDispute.mockResolvedValueOnce(wonDispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/win
      const putHandler = mockServer.put.mock.calls[1][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.winDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.send).toHaveBeenCalledWith(wonDispute);
    });

    it('should handle dispute win errors', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute win
      const error = new Error('Dispute not found');
      mockDisputeService.winDispute.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/win
      const putHandler = mockServer.put.mock.calls[1][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.winDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to win dispute',
        details: error.message,
      });
    });
  });

  describe('PUT /disputes/:disputeId/lose', () => {
    it('should lose a dispute', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute loss
      const lostDispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'lost',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.loseDispute.mockResolvedValueOnce(lostDispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/lose
      const putHandler = mockServer.put.mock.calls[2][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.loseDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.send).toHaveBeenCalledWith(lostDispute);
    });

    it('should handle dispute loss errors', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute loss
      const error = new Error('Dispute not found');
      mockDisputeService.loseDispute.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/lose
      const putHandler = mockServer.put.mock.calls[2][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.loseDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to lose dispute',
        details: error.message,
      });
    });
  });

  describe('PUT /disputes/:disputeId/reject', () => {
    it('should reject a dispute', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute rejection
      const rejectedDispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'rejected',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.rejectDispute.mockResolvedValueOnce(rejectedDispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/reject
      const putHandler = mockServer.put.mock.calls[3][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.rejectDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.send).toHaveBeenCalledWith(rejectedDispute);
    });

    it('should handle dispute rejection errors', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute rejection
      const error = new Error('Dispute not found');
      mockDisputeService.rejectDispute.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for PUT /disputes/:disputeId/reject
      const putHandler = mockServer.put.mock.calls[3][1];

      await putHandler(mockRequest, mockReply);

      expect(mockDisputeService.rejectDispute).toHaveBeenCalledWith('dp_123');
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to reject dispute',
        details: error.message,
      });
    });
  });

  describe('GET /disputes/:disputeId', () => {
    it('should get a dispute by ID', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful dispute retrieval
      const dispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeService.getDisputeById.mockResolvedValueOnce(dispute);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for GET /disputes/:disputeId
      const getHandler = mockServer.get.mock.calls[0][1];

      await getHandler(mockRequest, mockReply);

      expect(mockDisputeService.getDisputeById).toHaveBeenCalledWith('dp_123');
      expect(mockReply.send).toHaveBeenCalledWith(dispute);
    });

    it('should return 404 if dispute not found', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock dispute not found
      mockDisputeService.getDisputeById.mockResolvedValueOnce(null);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for GET /disputes/:disputeId
      const getHandler = mockServer.get.mock.calls[0][1];

      await getHandler(mockRequest, mockReply);

      expect(mockDisputeService.getDisputeById).toHaveBeenCalledWith('dp_123');
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Dispute not found' });
    });

    it('should handle dispute retrieval errors', async () => {
      const mockRequest = {
        params: {
          disputeId: 'dp_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed dispute retrieval
      const error = new Error('Database error');
      mockDisputeService.getDisputeById.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for GET /disputes/:disputeId
      const getHandler = mockServer.get.mock.calls[0][1];

      await getHandler(mockRequest, mockReply);

      expect(mockDisputeService.getDisputeById).toHaveBeenCalledWith('dp_123');
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to get dispute',
        details: error.message,
      });
    });
  });

  describe('GET /disputes/payment-intent/:paymentIntentId', () => {
    it('should get disputes by payment intent ID', async () => {
      const mockRequest = {
        params: {
          paymentIntentId: 'pi_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock successful disputes retrieval
      const disputes: Dispute[] = [
        {
          id: 'dp_123',
          paymentIntentId: 'pi_123',
          status: 'pending',
          reason: 'product_not_received',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'dp_456',
          paymentIntentId: 'pi_123',
          status: 'resolved',
          reason: 'product_damaged',
          resolution: 'Partial refund issued',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockDisputeService.getDisputesByPaymentIntentId.mockResolvedValueOnce(disputes);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for GET /disputes/payment-intent/:paymentIntentId
      const getHandler = mockServer.get.mock.calls[1][1];

      await getHandler(mockRequest, mockReply);

      expect(mockDisputeService.getDisputesByPaymentIntentId).toHaveBeenCalledWith('pi_123');
      expect(mockReply.send).toHaveBeenCalledWith(disputes);
    });

    it('should handle disputes retrieval errors', async () => {
      const mockRequest = {
        params: {
          paymentIntentId: 'pi_123',
        },
      };

      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };

      // Mock failed disputes retrieval
      const error = new Error('Database error');
      mockDisputeService.getDisputesByPaymentIntentId.mockRejectedValueOnce(error);

      await disputeController.registerRoutes(mockServer);

      // Get the handler function for GET /disputes/payment-intent/:paymentIntentId
      const getHandler = mockServer.get.mock.calls[1][1];

      await getHandler(mockRequest, mockReply);

      expect(mockDisputeService.getDisputesByPaymentIntentId).toHaveBeenCalledWith('pi_123');
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: 'Failed to get disputes',
        details: error.message,
      });
    });
  });
});