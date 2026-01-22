import { RecommendationEntity } from '../../../../src/domain/models/Recommendation';

describe('Recommendation', () => {
  describe('create', () => {
    it('should create a recommendation with correct properties', () => {
      // Arrange
      const userId = 'user123';
      const candidates = [{ id: 'content456' }];
      const context = { source: 'preferences' };

      // Act
      const recommendation = RecommendationEntity.create(userId, candidates, context);

      // Assert
      expect(recommendation.userId).toBe(userId);
      expect(recommendation.candidates).toEqual(candidates);
      expect(recommendation.context).toEqual(context);
      expect(recommendation.id).toBeDefined();
      expect(recommendation.createdAt).toBeInstanceOf(Date);
      expect(recommendation.servedAt).toBeInstanceOf(Date);
    });
  });

  describe('isExpired', () => {
    it('should return false for a recommendation (recommendations don\'t expire in this schema)', () => {
      // Arrange
      const recommendation = RecommendationEntity.create('user123', [{ id: 'content456' }], { source: 'preferences' });

      // Act
      const isExpired = recommendation.isExpired();

      // Assert
      expect(isExpired).toBe(false);
    });
  });

  describe('updateServedAt', () => {
    it('should update the servedAt timestamp', () => {
      // Arrange
      const recommendation = RecommendationEntity.create('user123', [{ id: 'content456' }], { source: 'preferences' });
      const newServedAt = new Date(Date.now() + 1000);

      // Act
      recommendation.updateServedAt(newServedAt);

      // Assert
      expect(recommendation.servedAt).toBe(newServedAt);
    });
  });
});