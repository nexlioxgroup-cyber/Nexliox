'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, Share, Send, MoreHorizontal, User, Calendar, Clock, ThumbsUp, ThumbsDown, Laugh, Heart as HeartIcon, Angry, Eye, Filter, Search, Bookmark } from 'lucide-react';

// Mock data for reactions and comments
const mockReactions = [
  { id: 1, type: 'like', count: 124, users: ['You', 'Alex Johnson', 'Maria Garcia', 'David Wilson'] },
  { id: 2, type: 'love', count: 42, users: ['Sarah Thompson', 'Michael Chen'] },
  { id: 3, type: 'laugh', count: 18, users: ['James Brown', 'Emma Davis'] },
  { id: 4, type: 'wow', count: 7, users: ['Robert Miller'] },
  { id: 5, type: 'sad', count: 3, users: ['Olivia Wilson'] },
  { id: 6, type: 'angry', count: 1, users: ['Daniel Taylor'] },
];

const mockComments = [
  {
    id: 1,
    author: {
      name: 'Alex Johnson',
      title: 'Senior Software Engineer',
      avatar: '/placeholder-avatar.jpg',
      isVerified: true,
    },
    content: 'This is a great insight! I\'ve been implementing similar strategies in my projects and have seen significant improvements in performance.',
    time: '2h ago',
    likes: 12,
    isLiked: false,
    replies: [
      {
        id: 1,
        author: {
          name: 'Maria Garcia',
          title: 'Product Manager',
          avatar: '/placeholder-avatar.jpg',
          isVerified: false,
        },
        content: 'Could you share more details about the implementation? I\'m curious about the specific techniques you used.',
        time: '1h ago',
        likes: 3,
        isLiked: true,
      }
    ]
  },
  {
    id: 2,
    author: {
      name: 'Sarah Williams',
      title: 'Tech Lead',
      avatar: '/placeholder-avatar.jpg',
      isVerified: false,
    },
    content: 'Interesting perspective. I think there are some additional factors to consider, such as team size and existing infrastructure.',
    time: '4h ago',
    likes: 8,
    isLiked: true,
    replies: []
  },
  {
    id: 3,
    author: {
      name: 'Michael Chen',
      title: 'Data Scientist',
      avatar: '/placeholder-avatar.jpg',
      isVerified: true,
    },
    content: 'Has anyone tried this approach with legacy systems? I\'m wondering about the migration challenges.',
    time: '6h ago',
    likes: 15,
    isLiked: false,
    replies: [
      {
        id: 2,
        author: {
          name: 'David Wilson',
          title: 'DevOps Engineer',
          avatar: '/placeholder-avatar.jpg',
          isVerified: false,
        },
        content: 'Yes, we did this last year. It was challenging but worth it. The key was to do it gradually with proper testing.',
        time: '5h ago',
        likes: 7,
        isLiked: false,
      },
      {
        id: 3,
        author: {
          name: 'Emma Rodriguez',
          title: 'Frontend Developer',
          avatar: '/placeholder-avatar.jpg',
          isVerified: false,
        },
        content: 'Agreed with David. The gradual approach helped us minimize downtime.',
        time: '4h ago',
        likes: 2,
        isLiked: false,
      }
    ]
  },
];

const mockPost = {
  id: 1,
  author: {
    name: 'You',
    title: 'Senior Developer',
    avatar: '/placeholder-avatar.jpg',
    isVerified: true,
  },
  content: 'Just published an article about modern React patterns. The key takeaway is that using custom hooks can significantly improve code reusability and maintainability.',
  time: '8h ago',
  likes: 124,
  comments: 23,
  shares: 8,
  isLiked: true,
};

export default function ProLinkReactionsCommentsViewPage() {
  const [post, setPost] = useState(mockPost);
  const [comments, setComments] = useState(mockComments);
  const [reactions, setReactions] = useState(mockReactions);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ commentId: number | null, replyId: number | null }>({ commentId: null, replyId: null });
  const [newReply, setNewReply] = useState('');
  const [activeTab, setActiveTab] = useState('comments');
  const [filter, setFilter] = useState('all');
  const [showAllReactions, setShowAllReactions] = useState(false);

  const handleLikePost = () => {
    setPost({
      ...post,
      isLiked: !post.isLiked,
      likes: post.isLiked ? post.likes - 1 : post.likes + 1
    });
  };

  const handleCommentLike = (commentId: number, replyId: number | null = null) => {
    if (replyId !== null) {
      // Handle reply like
      setComments(comments.map(comment => ({
        ...comment,
        replies: comment.replies.map(reply => 
          reply.id === replyId 
            ? { ...reply, isLiked: !reply.isLiked, likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1 } 
            : reply
        )
      })));
    } else {
      // Handle comment like
      setComments(comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, isLiked: !comment.isLiked, likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1 } 
          : comment
      ));
    }
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const newCommentObj = {
        id: comments.length + 1,
        author: {
          name: 'You',
          title: 'Your Title',
          avatar: '/placeholder-avatar.jpg',
          isVerified: true,
        },
        content: newComment,
        time: 'Just now',
        likes: 0,
        isLiked: false,
        replies: []
      };
      setComments([newCommentObj, ...comments]);
      setNewComment('');
      setPost({
        ...post,
        comments: post.comments + 1
      });
    }
  };

  const handleAddReply = (commentId: number) => {
    if (newReply.trim()) {
      setComments(comments.map(comment => {
        if (comment.id === commentId) {
          const newReplyObj = {
            id: comment.replies.length + 1,
            author: {
              name: 'You',
              title: 'Your Title',
              avatar: '/placeholder-avatar.jpg',
              isVerified: true,
            },
            content: newReply,
            time: 'Just now',
            likes: 0,
            isLiked: false,
          };
          return {
            ...comment,
            replies: [newReplyObj, ...comment.replies]
          };
        }
        return comment;
      }));
      setNewReply('');
      setReplyingTo({ commentId: null, replyId: null });
      setPost({
        ...post,
        comments: post.comments + 1
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (replyingTo.commentId !== null) {
        handleAddReply(replyingTo.commentId);
      } else {
        handleAddComment();
      }
    }
  };

  const getReactionIcon = (type: string) => {
    switch (type) {
      case 'like': return <ThumbsUp className="w-4 h-4" />;
      case 'love': return <HeartIcon className="w-4 h-4" />;
      case 'laugh': return <Laugh className="w-4 h-4" />;
      case 'wow': return <Eye className="w-4 h-4" />;
      case 'sad': return <ThumbsDown className="w-4 h-4" />;
      case 'angry': return <Angry className="w-4 h-4" />;
      default: return <ThumbsUp className="w-4 h-4" />;
    }
  };

  const renderReactions = () => {
    const displayedReactions = showAllReactions ? reactions : reactions.slice(0, 4);
    
    return (
      <div className="flex flex-wrap items-center">
        {displayedReactions.map(reaction => (
          <div key={reaction.id} className="flex items-center mr-3">
            <div className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded-full">
              {getReactionIcon(reaction.type)}
            </div>
            <span className="ml-1 text-sm">{reaction.count}</span>
          </div>
        ))}
        {!showAllReactions && reactions.length > 4 && (
          <button 
            className="text-blue-600 text-sm font-medium ml-2"
            onClick={() => setShowAllReactions(true)}
          >
            +{reactions.length - 4} more
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Reactions & Comments</h1>
          <div className="flex space-x-3">
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filter
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center">
              <Search className="w-5 h-5 mr-2" />
              Search
            </button>
          </div>
        </div>

        {/* Original post */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-start">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
            <div className="ml-4 flex-1">
              <div className="flex justify-between">
                <div>
                  <div className="flex items-center">
                    <h3 className="font-semibold">{post.author.name}</h3>
                  </div>
                  <p className="text-gray-600 text-sm">{post.author.title}</p>
                </div>
                <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mt-3">
                <p>{post.content}</p>
              </div>
              
              <div className="flex items-center mt-4 text-gray-600">
                <Calendar className="w-4 h-4 mr-1" />
                <span className="mr-4">{post.time}</span>
                {renderReactions()}
              </div>
              
              <div className="flex justify-between text-gray-600 mt-4">
                <div className="flex space-x-4">
                  <button 
                    onClick={handleLikePost}
                    className={`flex items-center space-x-1 ${
                      post.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                    }`}
                  >
                    <ThumbsUp className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                    <span>{post.likes}</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-gray-900">
                    <MessageCircle className="w-5 h-5" />
                    <span>{post.comments}</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-gray-900">
                    <Share className="w-5 h-5" />
                    <span>{post.shares}</span>
                  </button>
                </div>
                <button className="flex items-center space-x-1 hover:text-gray-900">
                  <Bookmark className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs for reactions and comments */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'comments' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('comments')}
              >
                Comments ({post.comments})
              </button>
              <button 
                className={`px-6 py-4 font-medium ${
                  activeTab === 'reactions' 
                    ? 'border-b-2 border-blue-600 text-blue-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('reactions')}
              >
                Reactions ({reactions.reduce((sum, reaction) => sum + reaction.count, 0)})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'comments' ? (
              <div>
                {/* Add comment */}
                <div className="flex mb-8">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10 mr-4" />
                  <div className="flex-1">
                    <textarea
                      placeholder="Add a comment"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      rows={3}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyPress={handleKeyPress}
                    />
                    <div className="flex justify-end mt-3 space-x-3">
                      <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                        GIF
                      </button>
                      <button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className={`px-4 py-2 rounded-lg font-medium ${
                          newComment.trim() 
                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Comment
                      </button>
                    </div>
                  </div>
                </div>

                {/* Comments list */}
                <div className="space-y-6">
                  {comments.map(comment => (
                    <div key={comment.id} className="flex">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10 mr-4" />
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="font-semibold">{comment.author.name}</h3>
                              <p className="text-gray-600 text-sm">{comment.author.title}</p>
                            </div>
                            <span className="text-gray-500 text-sm">{comment.time}</span>
                          </div>
                          <p className="mt-2 text-gray-700">{comment.content}</p>
                        </div>
                        
                        <div className="flex items-center mt-2 space-x-4 text-gray-600">
                          <button 
                            onClick={() => handleCommentLike(comment.id)}
                            className={`flex items-center space-x-1 ${
                              comment.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                            }`}
                          >
                            <ThumbsUp className={`w-4 h-4 ${comment.isLiked ? 'fill-current' : ''}`} />
                            <span className="text-sm">{comment.likes}</span>
                          </button>
                          <button 
                            className="flex items-center space-x-1 hover:text-gray-900"
                            onClick={() => setReplyingTo({ commentId: comment.id, replyId: null })}
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-sm">Reply</span>
                          </button>
                        </div>

                        {/* Replies */}
                        {comment.replies.length > 0 && (
                          <div className="mt-4 ml-8 space-y-4">
                            {comment.replies.map(reply => (
                              <div key={reply.id} className="flex">
                                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8 mr-3" />
                                <div className="flex-1">
                                  <div className="bg-gray-100 rounded-lg p-3">
                                    <div className="flex justify-between">
                                      <div>
                                        <h3 className="font-semibold text-sm">{reply.author.name}</h3>
                                        <p className="text-gray-600 text-xs">{reply.author.title}</p>
                                      </div>
                                      <span className="text-gray-500 text-xs">{reply.time}</span>
                                    </div>
                                    <p className="mt-1 text-gray-700 text-sm">{reply.content}</p>
                                  </div>
                                  
                                  <div className="flex items-center mt-2 space-x-4 text-gray-600 text-sm">
                                    <button 
                                      onClick={() => handleCommentLike(comment.id, reply.id)}
                                      className={`flex items-center space-x-1 ${
                                        reply.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                                      }`}
                                    >
                                      <ThumbsUp className={`w-3 h-3 ${reply.isLiked ? 'fill-current' : ''}`} />
                                      <span>{reply.likes}</span>
                                    </button>
                                    <button className="flex items-center space-x-1 hover:text-gray-900">
                                      <MessageCircle className="w-3 h-3" />
                                      <span>Reply</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Reply input */}
                        {replyingTo.commentId === comment.id && replyingTo.replyId === null && (
                          <div className="mt-4 ml-8 flex">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8 mr-3" />
                            <div className="flex-1">
                              <textarea
                                placeholder="Write a reply"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                rows={2}
                                value={newReply}
                                onChange={(e) => setNewReply(e.target.value)}
                                onKeyPress={handleKeyPress}
                              />
                              <div className="flex justify-end mt-2 space-x-3">
                                <button 
                                  onClick={() => setReplyingTo({ commentId: null, replyId: null })}
                                  className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-lg text-sm"
                                >
                                  Cancel
                                </button>
                                <button 
                                  onClick={() => handleAddReply(comment.id)}
                                  disabled={!newReply.trim()}
                                  className={`px-3 py-1 rounded-lg text-sm font-medium ${
                                    newReply.trim() 
                                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                  }`}
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-semibold mb-4">Reactions</h2>
                <div className="space-y-4">
                  {reactions.map(reaction => (
                    <div key={reaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full mr-4">
                          {getReactionIcon(reaction.type)}
                        </div>
                        <div>
                          <h3 className="font-medium capitalize">{reaction.type}</h3>
                          <p className="text-gray-600 text-sm">{reaction.count} reactions</p>
                        </div>
                      </div>
                      <div className="text-gray-700">
                        {reaction.users.slice(0, 3).join(', ')}
                        {reaction.users.length > 3 && ` +${reaction.users.length - 3} more`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}