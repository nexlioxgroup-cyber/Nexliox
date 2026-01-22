import { AnalyticsServiceImpl } from "../../src/application/services/AnalyticsServiceImpl";
import { CreatorEventRepositoryImpl } from "../../src/infrastructure/repositories/CreatorEventRepositoryImpl";
import { EventType } from "../../src/domain/models/CreatorEvent";

describe("AnalyticsService", () => {
  let analyticsService: AnalyticsServiceImpl;
  let mockCreatorEventRepository: jest.Mocked<CreatorEventRepositoryImpl>;

  beforeEach(() => {
    mockCreatorEventRepository = {
      findById: jest.fn(),
      findByCreatorId: jest.fn(),
      findByEventType: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      findEventsAfter: jest.fn(),
    } as any;

    analyticsService = new AnalyticsServiceImpl(mockCreatorEventRepository);
  });

  describe("getCreatorDashboard", () => {
    it("should return dashboard data", async () => {
      mockCreatorEventRepository.findByCreatorId.mockResolvedValue([]);
      const result = await analyticsService.getCreatorDashboard("creator1");

      expect(result).toEqual({
        creatorId: "creator1",
        metrics: {
          totalEvents: 0,
          eventTypes: {},
          recentActivity: [],
        },
        lastUpdated: expect.any(Date),
      });
    });
  });

  describe("getCreatorAnalytics", () => {
    it("should return analytics data", async () => {
      mockCreatorEventRepository.findEventsAfter.mockResolvedValue([]);
      const result = await analyticsService.getCreatorAnalytics(
        "creator1",
        "views",
        "7d",
      );

      expect(result).toEqual({
        totalEvents: 0,
        dateRange: {
          start: expect.any(Date),
          end: expect.any(Date),
        },
        dataPoints: [],
      });
    });
  });

  describe("logCreatorEvent", () => {
    it("should log a creator event", async () => {
      const mockEvent = {
        id: "1",
        creatorId: "creator1",
        eventType: EventType.METRIC_UPDATED,
        metricValues: { views: 100 },
        timestamp: new Date(),
      };

      mockCreatorEventRepository.create.mockResolvedValue(mockEvent);

      const result = await analyticsService.logCreatorEvent(
        "creator1",
        EventType.METRIC_UPDATED,
        { views: 100 },
      );

      expect(result).toEqual(mockEvent);
      expect(mockCreatorEventRepository.create).toHaveBeenCalledWith({
        creatorId: "creator1",
        eventType: EventType.METRIC_UPDATED,
        metricValues: { views: 100 },
      });
    });

    it("should log a creator event with content references", async () => {
      const mockEvent = {
        id: "1",
        creatorId: "creator1",
        videoId: "video1",
        postId: "post1",
        eventType: EventType.METRIC_UPDATED,
        metricValues: { views: 100 },
        timestamp: new Date(),
      };

      mockCreatorEventRepository.create.mockResolvedValue(mockEvent);

      const result = await analyticsService.logCreatorEvent(
        "creator1",
        EventType.METRIC_UPDATED,
        { views: 100 },
        "video1",
        "post1",
      );

      expect(result).toEqual(mockEvent);
      expect(mockCreatorEventRepository.create).toHaveBeenCalledWith({
        creatorId: "creator1",
        videoId: "video1",
        postId: "post1",
        eventType: EventType.METRIC_UPDATED,
        metricValues: { views: 100 },
      });
    });
  });

  describe("getEventsByCreator", () => {
    it("should return events for a creator", async () => {
      const mockEvents = [
        {
          id: "1",
          creatorId: "creator1",
          eventType: EventType.METRIC_UPDATED,
          metricValues: { views: 100 },
          timestamp: new Date(),
        },
        {
          id: "2",
          creatorId: "creator1",
          eventType: EventType.SCHEDULE_CREATED,
          metricValues: { schedules: 5 },
          timestamp: new Date(),
        },
      ];

      mockCreatorEventRepository.findByCreatorId.mockResolvedValue(mockEvents);

      const result = await analyticsService.getEventsByCreator("creator1");

      expect(result).toEqual(mockEvents);
      expect(mockCreatorEventRepository.findByCreatorId).toHaveBeenCalledWith(
        "creator1",
        undefined,
        undefined,
      );
    });

    it("should return events for a creator with pagination", async () => {
      const mockEvents = [
        {
          id: "1",
          creatorId: "creator1",
          eventType: EventType.METRIC_UPDATED,
          metricValues: { views: 100 },
          timestamp: new Date(),
        },
      ];

      mockCreatorEventRepository.findByCreatorId.mockResolvedValue(mockEvents);

      const result = await analyticsService.getEventsByCreator(
        "creator1",
        10,
        20,
      );

      expect(result).toEqual(mockEvents);
      expect(mockCreatorEventRepository.findByCreatorId).toHaveBeenCalledWith(
        "creator1",
        10,
        20,
      );
    });
  });
});
