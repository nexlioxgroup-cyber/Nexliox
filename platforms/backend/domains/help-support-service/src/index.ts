import { HelpSupportService } from './application/services/HelpSupportService';
import { HelpSupportServiceImpl } from './application/services/HelpSupportServiceImpl';
import { TriageService } from './application/services/TriageService';
import { TriageServiceImpl } from './application/services/TriageServiceImpl';
import { KBService } from './application/services/KBService';
import { KBServiceImpl } from './application/services/KBServiceImpl';
import { AuditService } from './application/services/AuditService';
import { AuditServiceImpl } from './application/services/AuditServiceImpl';

// Import middleware
import * as Middleware from './infrastructure/middleware';

import { Ticket } from './domain/models/Ticket';
import { TicketComment } from './domain/models/TicketComment';
import { SLAPolicy } from './domain/models/SLAPolicy';
import { SupportAudit } from './domain/models/SupportAudit';

import { TicketRepository } from './domain/repositories/TicketRepository';
import { TicketCommentRepository } from './domain/repositories/TicketCommentRepository';
import { SLAPolicyRepository } from './domain/repositories/SLAPolicyRepository';
import { SupportAuditRepository } from './domain/repositories/SupportAuditRepository';

import { TicketRepositoryImpl } from './infrastructure/repositories/TicketRepositoryImpl';
import { TicketCommentRepositoryImpl } from './infrastructure/repositories/TicketCommentRepositoryImpl';
import { SLAPolicyRepositoryImpl } from './infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SupportAuditRepositoryImpl } from './infrastructure/repositories/SupportAuditRepositoryImpl';

import { HelpSupportController } from './presentation/controllers/HelpSupportController';
import { TriageController } from './presentation/controllers/TriageController';
import { KBController } from './presentation/controllers/KBController';
import { AuditController } from './presentation/controllers/AuditController';
import { StatsController } from './presentation/controllers/StatsController';

export {
  // Application Services
  HelpSupportService,
  HelpSupportServiceImpl,
  TriageService,
  TriageServiceImpl,
  KBService,
  KBServiceImpl,
  AuditService,
  AuditServiceImpl,
  
  // Domain Models
  Ticket,
  TicketComment,
  SLAPolicy,
  SupportAudit,
  
  // Repository Interfaces
  TicketRepository,
  TicketCommentRepository,
  SLAPolicyRepository,
  SupportAuditRepository,
  
  // Repository Implementations
  TicketRepositoryImpl,
  TicketCommentRepositoryImpl,
  SLAPolicyRepositoryImpl,
  SupportAuditRepositoryImpl,
  
  // Controllers
  HelpSupportController,
  TriageController,
  KBController,
  AuditController,
  StatsController,
  
  // Middleware
  Middleware
};