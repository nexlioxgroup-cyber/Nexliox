import { ScheduleServiceImpl } from '../../src/application/services/ScheduleServiceImpl';
import { ScheduleRepositoryImpl } from '../../src/infrastructure/repositories/ScheduleRepositoryImpl';
import { ScheduleStatus } from '../../src/domain/models/Schedule';

describe('ScheduleService', () => {
  let scheduleService: ScheduleServiceImpl;
  let mockScheduleRepository: jest.Mocked<ScheduleRepositoryImpl>;

  beforeEach(() => {
    mockScheduleRepository = {
      findById: jest.fn(),
      findByCreatorId: jest.fn(),
      findByScheduleToken: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateStatus: jest.fn(),
      delete: jest.fn(),
      findScheduledBefore: jest.fn()
    } as any;

    scheduleService = new ScheduleServiceImpl(mockScheduleRepository);
  });

  describe('getSchedule', () => {
    it('should return a schedule when found', async () => {
      const mockSchedule = {
        id: '1',
        creatorId: 'creator1',
        postSpec: {},
        scheduledAt: new Date(),
        status: ScheduleStatus.DRAFT,
        scheduleToken: 'token1',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduleRepository.findById.mockResolvedValue(mockSchedule);

      const result = await scheduleService.getSchedule('1');

      expect(result).toEqual(mockSchedule);
      expect(mockScheduleRepository.findById).toHaveBeenCalledWith('1');
    });
  });

  describe('createSchedule', () => {
    it('should create a new schedule', async () => {
      const mockSchedule = {
        id: '1',
        creatorId: 'creator1',
        postSpec: { content: 'test' },
        scheduledAt: new Date(),
        status: ScheduleStatus.DRAFT,
        scheduleToken: 'token1',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduleRepository.create.mockResolvedValue(mockSchedule);

      const result = await scheduleService.createSchedule('creator1', { content: 'test' }, new Date(), 'token1');

      expect(result).toEqual(mockSchedule);
      expect(mockScheduleRepository.create).toHaveBeenCalledWith({
        creatorId: 'creator1',
        postSpec: { content: 'test' },
        scheduledAt: expect.any(Date),
        status: ScheduleStatus.DRAFT,
        scheduleToken: 'token1'
      });
    });
  });

  describe('updateScheduleStatus', () => {
    it('should update schedule status', async () => {
      const mockSchedule = {
        id: '1',
        creatorId: 'creator1',
        postSpec: { content: 'test' },
        scheduledAt: new Date(),
        status: ScheduleStatus.SCHEDULED,
        scheduleToken: 'token1',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduleRepository.updateStatus.mockResolvedValue(mockSchedule);

      const result = await scheduleService.updateScheduleStatus('1', ScheduleStatus.SCHEDULED);

      expect(result).toEqual(mockSchedule);
      expect(mockScheduleRepository.updateStatus).toHaveBeenCalledWith('1', ScheduleStatus.SCHEDULED);
    });
  });

  describe('deleteSchedule', () => {
    it('should delete a schedule', async () => {
      mockScheduleRepository.delete.mockResolvedValue(true);

      const result = await scheduleService.deleteSchedule('1');

      expect(result).toBe(true);
      expect(mockScheduleRepository.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('executeScheduledPosts', () => {
    it('should execute scheduled posts', async () => {
      const now = new Date();
      const mockSchedules = [
        {
          id: '1',
          creatorId: 'creator1',
          postSpec: { content: 'test1' },
          scheduledAt: new Date(now.getTime() - 1000), // 1 second ago
          status: ScheduleStatus.SCHEDULED,
          scheduleToken: 'token1',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '2',
          creatorId: 'creator2',
          postSpec: { content: 'test2' },
          scheduledAt: new Date(now.getTime() + 1000), // 1 second in future
          status: ScheduleStatus.SCHEDULED,
          scheduleToken: 'token2',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockScheduleRepository.findScheduledBefore.mockResolvedValue(mockSchedules);
      mockScheduleRepository.updateStatus.mockResolvedValue({} as any);

      await scheduleService.executeScheduledPosts();

      expect(mockScheduleRepository.findScheduledBefore).toHaveBeenCalledWith(expect.any(Date));
      expect(mockScheduleRepository.updateStatus).toHaveBeenCalledWith('1', ScheduleStatus.PUBLISHED);
      expect(mockScheduleRepository.updateStatus).toHaveBeenCalledTimes(1);
    });
  });
});