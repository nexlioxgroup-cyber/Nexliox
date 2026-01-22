import { ScheduleRepositoryImpl } from '../../../src/infrastructure/repositories/ScheduleRepositoryImpl';
import { ScheduleStatus } from '../../../src/domain/models/Schedule';
import DatabaseConnection from '../../../src/infrastructure/database/DatabaseConnection';

// Mock the database connection
jest.mock('../../../src/infrastructure/database/DatabaseConnection');

describe('ScheduleRepositoryImpl', () => {
  let scheduleRepository: ScheduleRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create mock database
    mockDb = {
      query: jest.fn()
    };
    
    // Mock the DatabaseConnection.getInstance() to return our mock
    (DatabaseConnection.getInstance as jest.Mock).mockReturnValue(mockDb);
    
    scheduleRepository = new ScheduleRepositoryImpl();
  });

  describe('findById', () => {
    it('should return a schedule when found', async () => {
      const mockRow = {
        id: '1',
        creator_id: 'creator1',
        post_spec: { content: 'Test post' },
        scheduled_at: new Date('2023-12-01T10:00:00Z'),
        status: 'scheduled',
        schedule_token: 'token123',
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-02')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const result = await scheduleRepository.findById('1');

      expect(result).toEqual({
        id: '1',
        creatorId: 'creator1',
        postSpec: { content: 'Test post' },
        scheduledAt: new Date('2023-12-01T10:00:00Z'),
        status: 'scheduled',
        scheduleToken: 'token123',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02')
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at'),
        ['1']
      );
    });

    it('should return null when schedule not found', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await scheduleRepository.findById('1');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new schedule', async () => {
      const mockRow = {
        id: '1',
        creator_id: 'creator1',
        post_spec: { content: 'New post' },
        scheduled_at: new Date('2023-12-01T10:00:00Z'),
        status: 'draft',
        schedule_token: 'token456',
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-01')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const scheduleData = {
        creatorId: 'creator1',
        postSpec: { content: 'New post' },
        scheduledAt: new Date('2023-12-01T10:00:00Z'),
        status: ScheduleStatus.DRAFT,
        scheduleToken: 'token456'
      };

      const result = await scheduleRepository.create(scheduleData);

      expect(result).toEqual({
        id: '1',
        creatorId: 'creator1',
        postSpec: { content: 'New post' },
        scheduledAt: new Date('2023-12-01T10:00:00Z'),
        status: 'draft',
        scheduleToken: 'token456',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01')
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO schedules'),
        expect.arrayContaining(['creator1', { content: 'New post' }, expect.any(Date), 'draft', 'token456', expect.any(Date), expect.any(Date)])
      );
    });
  });

  describe('updateStatus', () => {
    it('should update schedule status', async () => {
      const mockRow = {
        id: '1',
        creator_id: 'creator1',
        post_spec: { content: 'Test post' },
        scheduled_at: new Date('2023-12-01T10:00:00Z'),
        status: 'published',
        schedule_token: 'token123',
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-03')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const result = await scheduleRepository.updateStatus('1', ScheduleStatus.PUBLISHED);

      expect(result).toEqual({
        id: '1',
        creatorId: 'creator1',
        postSpec: { content: 'Test post' },
        scheduledAt: new Date('2023-12-01T10:00:00Z'),
        status: 'published',
        scheduleToken: 'token123',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-03')
      });
    });
  });

  describe('findScheduledBefore', () => {
    it('should find schedules scheduled before a given date', async () => {
      const mockRows = [
        {
          id: '1',
          creator_id: 'creator1',
          post_spec: { content: 'Post 1' },
          scheduled_at: new Date('2023-12-01T09:00:00Z'),
          status: 'scheduled',
          schedule_token: 'token1',
          created_at: new Date('2023-01-01'),
          updated_at: new Date('2023-01-01')
        },
        {
          id: '2',
          creator_id: 'creator2',
          post_spec: { content: 'Post 2' },
          scheduled_at: new Date('2023-12-01T09:30:00Z'),
          status: 'scheduled',
          schedule_token: 'token2',
          created_at: new Date('2023-01-02'),
          updated_at: new Date('2023-01-02')
        }
      ];

      mockDb.query.mockResolvedValue({ rows: mockRows });

      const result = await scheduleRepository.findScheduledBefore(new Date('2023-12-01T10:00:00Z'));

      expect(result).toEqual([
        {
          id: '1',
          creatorId: 'creator1',
          postSpec: { content: 'Post 1' },
          scheduledAt: new Date('2023-12-01T09:00:00Z'),
          status: 'scheduled',
          scheduleToken: 'token1',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date('2023-01-01')
        },
        {
          id: '2',
          creatorId: 'creator2',
          postSpec: { content: 'Post 2' },
          scheduledAt: new Date('2023-12-01T09:30:00Z'),
          status: 'scheduled',
          scheduleToken: 'token2',
          createdAt: new Date('2023-01-02'),
          updatedAt: new Date('2023-01-02')
        }
      ]);
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE scheduled_at <= $1 AND status = \'scheduled\''),
        [expect.any(Date)]
      );
    });
  });
});