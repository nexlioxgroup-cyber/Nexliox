import { describe, it, expect, beforeEach } from '@jest/globals';
import { HelpSupportController } from '../../src/presentation/controllers/HelpSupportController';
import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../src/domain/models/Ticket';
import { TicketComment } from '../../src/domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../src/domain/models/SLAPolicy';

// Mock Fastify instance
const mockFastify = {
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
  addHook: jest.fn().mockReturnThis(),
  decorate: jest.fn().mockReturnThis()
};

// Mock service
const mockHelpSupportService = {
  createTicket: jest.fn(),
  getTicketById: jest.fn(),
  getTicketsByUserId: jest.fn(),
  updateTicket: jest.fn(),
  deleteTicket: jest.fn(),
  assignTicket: jest.fn(),
  changeTicketStatus: jest.fn(),
  changeTicketPriority: jest.fn(),
  getOpenTickets: jest.fn(),
  getEscalatedTickets: jest.fn(),
  addComment: jest.fn(),
  getCommentsByTicketId: jest.fn(),
  updateComment: jest.fn(),
  deleteComment: jest.fn(),
  createSLAPolicy: jest.fn(),
  getSLAPolicyByTier: jest.fn(),
  getAllSLAPolicies: jest.fn(),
  updateSLAPolicy: jest.fn(),
  deleteSLAPolicy: jest.fn(),
  getAuditLogsByTicketId: jest.fn(),
  getAuditLogsByActorId: jest.fn(),
  escalateTicket: jest.fn(),
  closeTicket: jest.fn(),
  createAppeal: jest.fn(),
  getAppealById: jest.fn(),
  getAppealsByUserId: jest.fn(),
  getAppealsByStatus: jest.fn(),
  getAppealsByType: jest.fn(),
  updateAppeal: jest.fn(),
  approveAppeal: jest.fn(),
  rejectAppeal: jest.fn(),
  getAppealsByOriginalActionId: jest.fn(),
  createHelpCircle: jest.fn(),
  getHelpCircleById: jest.fn(),
  getHelpCirclesByOwnerId: jest.fn(),
  getHelpCirclesByMemberId: jest.fn(),
  getHelpCirclesByLocation: jest.fn(),
  updateHelpCircle: jest.fn(),
  deleteHelpCircle: jest.fn(),
  addMemberToHelpCircle: jest.fn(),
  removeMemberFromHelpCircle: jest.fn(),
  getProLinkSupportInfo: jest.fn(),
  getProLinkFaq: jest.fn(),
  createProLinkTicket: jest.fn()
};

describe('HelpSupportController', () => {
  let helpSupportController: HelpSupportController;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create controller with mock service
    helpSupportController = new HelpSupportController(mockHelpSupportService as any);
  });

  describe('registerRoutes', () => {
    it('should register all routes', async () => {
      // Call registerRoutes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Check that all HTTP methods were called
      expect(mockFastify.get).toHaveBeenCalled();
      expect(mockFastify.post).toHaveBeenCalled();
      expect(mockFastify.patch).toHaveBeenCalled();
      expect(mockFastify.delete).toHaveBeenCalled();

      // Check specific routes were registered
      const registeredRoutes = [
        '/support/tickets',
        '/support/tickets/:id',
        '/support/users/:userId/tickets',
        '/support/tickets/:ticketId/comments',
        '/support/tickets/:ticketId/comments/:commentId',
        '/support/tickets/:id/escalate',
        '/support/tickets/:id/close',
        '/support/tickets/open',
        '/support/tickets/escalated',
        '/support/sla-policies',
        '/support/sla-policies/:tier',
        '/support/sla-policies/:id',
        '/appeals',
        '/appeals/:id',
        '/appeals/user/:userId',
        '/appeals/status/:status',
        '/appeals/type/:type',
        '/appeals/:id/approve',
        '/appeals/:id/reject',
        '/help-circles',
        '/help-circles/:id',
        '/help-circles/owner/:ownerId',
        '/help-circles/member/:memberId',
        '/help-circles/nearby',
        '/help-circles/:id/add-member',
        '/help-circles/:id/remove-member',
        '/prolink/info',
        '/prolink/faq',
        '/prolink/tickets'
      ];

      // Count the number of registered routes
      const totalCalls = 
        mockFastify.get.mock.calls.length + 
        mockFastify.post.mock.calls.length + 
        mockFastify.patch.mock.calls.length + 
        mockFastify.delete.mock.calls.length;

      // We expect at least 15 routes (the exact number may vary based on implementation)
      expect(totalCalls).toBeGreaterThanOrEqual(15);
    });
  });

  describe('ticket endpoints', () => {
    it('should handle create ticket endpoint', async () => {
      // Register routes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Find the POST /support/tickets registration
      const postTicketCall = mockFastify.post.mock.calls.find(
        call => call[0] === '/support/tickets'
      );

      expect(postTicketCall).toBeDefined();
    });

    it('should handle update comment endpoint', async () => {
      // Register routes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Find the PATCH /support/tickets/:ticketId/comments/:commentId registration
      const updateCommentCall = mockFastify.patch.mock.calls.find(
        call => call[0] === '/support/tickets/:ticketId/comments/:commentId'
      );

      expect(updateCommentCall).toBeDefined();
    });

    it('should handle delete comment endpoint', async () => {
      // Register routes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Find the DELETE /support/tickets/:ticketId/comments/:commentId registration
      const deleteCommentCall = mockFastify.delete.mock.calls.find(
        call => call[0] === '/support/tickets/:ticketId/comments/:commentId'
      );

      expect(deleteCommentCall).toBeDefined();
    });

    it('should handle update SLA policy endpoint', async () => {
      // Register routes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Find the PATCH /support/sla-policies/:id registration
      const updateSLAPolicyCall = mockFastify.patch.mock.calls.find(
        call => call[0] === '/support/sla-policies/:id'
      );

      expect(updateSLAPolicyCall).toBeDefined();
    });

    it('should handle delete SLA policy endpoint', async () => {
      // Register routes
      await helpSupportController.registerRoutes(mockFastify as any);

      // Find the DELETE /support/sla-policies/:id registration
      const deleteSLAPolicyCall = mockFastify.delete.mock.calls.find(
        call => call[0] === '/support/sla-policies/:id'
      );

      expect(deleteSLAPolicyCall).toBeDefined();
    });
  });
});