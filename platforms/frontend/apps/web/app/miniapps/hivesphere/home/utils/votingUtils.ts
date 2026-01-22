export interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  subreddit: string;
  timestamp: string;
  upvotes: number;
  downvotes: number;
  comments: number;
  awards: number;
  isUpvoted: boolean;
  isDownvoted: boolean;
  isSaved: boolean;
}

export const handleVote = (posts: Post[], postId: string, type: 'up' | 'down') => {
  return posts.map(post => {
    if (post.id === postId) {
      if (type === 'up') {
        const newUpvote = !post.isUpvoted;
        const newDownvote = post.isDownvoted ? false : post.isDownvoted;
        return {
          ...post,
          isUpvoted: newUpvote,
          isDownvoted: newDownvote,
          upvotes: newUpvote ? post.upvotes + 1 : post.upvotes - (post.isUpvoted ? 1 : 0),
          downvotes: newDownvote ? post.downvotes + 1 : post.downvotes - (post.isDownvoted ? 1 : 0),
        };
      } else {
        const newDownvote = !post.isDownvoted;
        const newUpvote = post.isUpvoted ? false : post.isUpvoted;
        return {
          ...post,
          isDownvoted: newDownvote,
          isUpvoted: newUpvote,
          downvotes: newDownvote ? post.downvotes + 1 : post.downvotes - (post.isDownvoted ? 1 : 0),
          upvotes: newUpvote ? post.upvotes + 1 : post.upvotes - (post.isUpvoted ? 1 : 0),
        };
      }
    }
    return post;
  });
};

export const handleSave = (posts: Post[], postId: string) => {
  return posts.map(post => 
    post.id === postId ? { ...post, isSaved: !post.isSaved } : post
  );
};