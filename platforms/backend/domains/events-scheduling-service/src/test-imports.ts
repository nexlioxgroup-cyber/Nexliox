// Test imports to see if TypeScript can resolve them
import { EventService } from './application/services/EventService';
import { RSVPService } from './application/services/RSVPService';
import { TicketService } from './application/services/TicketService';
import { ScheduledJobService } from './application/services/ScheduledJobService';

import { Event } from './domain/models/Event';
import { RSVP } from './domain/models/RSVP';
import { Ticket } from './domain/models/Ticket';
import { ScheduledJob } from './domain/models/ScheduledJob';

import { EventRepository } from './domain/repositories/EventRepository';
import { RSVPRepository } from './domain/repositories/RSVPRepository';
import { TicketRepository } from './domain/repositories/TicketRepository';
import { ScheduledJobRepository } from './domain/repositories/ScheduledJobRepository';

import { EventRepositoryImpl } from './infrastructure/repositories/EventRepositoryImpl';
import { RSVPRepositoryImpl } from './infrastructure/repositories/RSVPRepositoryImpl';
import { TicketRepositoryImpl } from './infrastructure/repositories/TicketRepositoryImpl';
import { ScheduledJobRepositoryImpl } from './infrastructure/repositories/ScheduledJobRepositoryImpl';

import { ReminderDispatchJob } from './background-jobs/ReminderDispatchJob';
import { ScheduledJobExecutor } from './background-jobs/ScheduledJobExecutor';
import { ExpiredRSVPCleanupJob } from './background-jobs/ExpiredRSVPCleanupJob';

console.log('All imports successful');