// QuickCast API Service for Web App
// Service for handling API calls for QuickCast mini app

// Define TypeScript interfaces
export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
}

export interface Tweet {
  id: string;
  userId: string;
  content: string;
  timestamp: string;
  likes: number;
  retweets: number;
  comments: number;
  isLiked: boolean;
  isRetweeted: boolean;
  isBookmarked: boolean;
  thread?: string[];
}

export interface TrendingTopic {
  id: string;
  name: string;
  tweetCount: number;
}

export interface SuggestedUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isFollowing: boolean;
}

// Mock API service for QuickCast
class QuickCastApiService {
  // Get home feed tweets
  async getHomeFeed(): Promise<Tweet[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock data
    const mockTweets: Tweet[] = [
      {
        id: '1',
        userId: 'user1',
        content: 'This is a sample micro-post in the QuickCast feed. Nexliox brings Twitter-like micro-posts to your social universe.',
        timestamp: '2h',
        likes: 24,
        retweets: 5,
        comments: 3,
        isLiked: false,
        isRetweeted: false,
        isBookmarked: false,
      },
      {
        id: '2',
        userId: 'user2',
        content: 'Engaging with the community through QuickCast micro-posts. Building the next-generation social experience.',
        timestamp: '4h',
        likes: 42,
        retweets: 12,
        comments: 8,
        isLiked: true,
        isRetweeted: false,
        isBookmarked: true,
        thread: ['This is a thread continuation: The future of social interaction is...', 'More thoughts on this topic...'],
      },
      {
        id: '3',
        userId: 'user3',
        content: 'Just discovered this amazing new framework that\'s going to change how we build social apps. The architecture is incredibly efficient!',
        timestamp: '6h',
        likes: 128,
        retweets: 34,
        comments: 21,
        isLiked: false,
        isRetweeted: true,
        isBookmarked: false,
      },
    ];
    
    return mockTweets;
  }

  // Get trending topics
  async getTrendingTopics(): Promise<TrendingTopic[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockTrending: TrendingTopic[] = [
      { id: '1', name: '#Nexliox', tweetCount: 12500 },
      { id: '2', name: '#QuickCast', tweetCount: 8900 },
      { id: '3', name: '#Social', tweetCount: 5600 },
    ];
    
    return mockTrending;
  }

  // Get suggested users
  async getSuggestedUsers(): Promise<SuggestedUser[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockUsers: SuggestedUser[] = [
      { id: '1', name: 'YetAnotherUser', username: '@yetanother', avatar: 'Y', isFollowing: false },
      { id: '2', name: 'RealUser', username: '@realuser', avatar: 'R', isFollowing: true },
      { id: '3', name: 'TechInnovator', username: '@techinnov8', avatar: 'T', isFollowing: false },
    ];
    
    return mockUsers;
  }

  // Post a new tweet
  async postTweet(content: string): Promise<Tweet> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const newTweet: Tweet = {
      id: Date.now().toString(),
      userId: 'current-user',
      content: content,
      timestamp: 'now',
      likes: 0,
      retweets: 0,
      comments: 0,
      isLiked: false,
      isRetweeted: false,
      isBookmarked: false,
    };
    
    return newTweet;
  }

  // Like a tweet
  async likeTweet(tweetId: string): Promise<{ success: boolean; tweet: Tweet }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // In a real implementation, this would update the server
    // For now, we'll just return a success response
    return { success: true, tweet: { id: tweetId } as Tweet };
  }

  // Retweet
  async retweet(tweetId: string): Promise<{ success: boolean; tweet: Tweet }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // In a real implementation, this would update the server
    // For now, we'll just return a success response
    return { success: true, tweet: { id: tweetId } as Tweet };
  }

  // Bookmark a tweet
  async bookmarkTweet(tweetId: string): Promise<{ success: boolean; tweet: Tweet }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // In a real implementation, this would update the server
    // For now, we'll just return a success response
    return { success: true, tweet: { id: tweetId } as Tweet };
  }

  // Follow a user
  async followUser(userId: string): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { success: true };
  }

  // Get user profile
  async getUserProfile(userId: string): Promise<User> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock user data
    return {
      id: userId,
      name: 'Sample User',
      username: '@sampleuser',
      avatar: 'S',
    };
  }

  // Get user tweets
  async getUserTweets(userId: string): Promise<Tweet[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock data
    return [
      {
        id: 'user-tweet-1',
        userId: userId,
        content: 'This is a tweet from the user profile',
        timestamp: '1d',
        likes: 5,
        retweets: 1,
        comments: 2,
        isLiked: false,
        isRetweeted: false,
        isBookmarked: false,
      },
    ];
  }

  // Get single tweet by id
  async getTweetById(tweetId: string): Promise<Tweet | null> {
    await new Promise(resolve => setTimeout(resolve, 300));
    // Return a mock tweet
    return {
      id: tweetId,
      userId: 'user1',
      content: `Mock tweet content for ${tweetId}`,
      timestamp: '1h',
      likes: 10,
      retweets: 2,
      comments: 1,
      isLiked: false,
      isRetweeted: false,
      isBookmarked: false,
    } as Tweet;
  }

  // Get thread by tweet id
  async getThreadById(tweetId: string): Promise<Tweet[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [
      { id: tweetId, userId: 'user1', content: 'Original tweet', timestamp: '2h', likes: 5, retweets: 0, comments: 2, isLiked: false, isRetweeted: false, isBookmarked: false },
      { id: `${tweetId}-1`, userId: 'user2', content: 'Reply 1', timestamp: '1h', likes: 2, retweets: 0, comments: 0, isLiked: false, isRetweeted: false, isBookmarked: false },
    ];
  }

  // Get poll by id
  async getPollById(pollId: string): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return { id: pollId, question: 'Which option?', options: [{ id: 'a', text: 'A', votes: 10 }, { id: 'b', text: 'B', votes: 5 }] };
  }

  // Get space by id
  async getSpaceById(spaceId: string): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return { id: spaceId, host: 'user_host', listeners: 42, title: 'Live Space' };
  }

  // Get posts for a hashtag
  async getHashtagPosts(tag: string): Promise<Tweet[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [{ id: 'h1', userId: 'user1', content: `Post for #${tag}`, timestamp: '3h', likes: 3, retweets: 0, comments: 1, isLiked: false, isRetweeted: false, isBookmarked: false }];
  }

  // Get posts for a topic
  async getTopicPosts(topic: string): Promise<Tweet[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [{ id: 't1', userId: 'user1', content: `Post for ${topic}`, timestamp: '5h', likes: 7, retweets: 1, comments: 2, isLiked: false, isRetweeted: false, isBookmarked: false }];
  }

  // Simple analytics stub
  async getAnalytics(userId: string): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { views: 1234, likes: 567, followers: 890 };
  }
}

export default new QuickCastApiService();