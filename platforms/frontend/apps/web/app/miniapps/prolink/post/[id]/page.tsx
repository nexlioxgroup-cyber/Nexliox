'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, Clock, ChevronUp, ChevronDown, MoreHorizontal, Plus, Search, Bell, Mail, Briefcase, Building, MapPin, Calendar, Link as LinkIcon, Camera, Video, Image, Smile, Send } from 'lucide-react';

// Mock data for a post
const mockPost = {
  id: '1',
  author: 'Alex Johnson',
  position: 'Senior Software Engineer at TechCorp',
  avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
  time: '2h ago',
  content: 'Just launched a new feature that improves our app performance by 40%! Excited to share the learnings from this project.',
  likes: 42,
  comments: 8,
  shares: 3,
  isLiked: false,
  isBookmarked: false,
};

// Mock data for comments
const mockComments = [
  {
    id: 'c1',
    author: 'Sarah Williams',
    position: 'Product Manager at InnovateX',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW',
    time: '1h ago',
    content: 'Congratulations on the launch! What was the biggest challenge you faced during the development?',
    likes: 3,
    isLiked: false,
  },
  {
    id: 'c2',
    author: 'Michael Chen',
    position: 'UX Designer at CreativeStudio',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC',
    time: '45m ago',
    content: 'This is impressive! The performance improvements will definitely enhance user experience.',
    likes: 5,
    isLiked: true,
  },
];

const PostDetailPage = ({ params }: { params: { id: string } }) => {
  const [post, setPost] = useState(mockPost);
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<{[key: string]: string}>({});

  const handleLike = () => {
    setPost({
      ...post,
      isLiked: !post.isLiked,
      likes: post.isLiked ? post.likes - 1 : post.likes + 1
    });
  };

  const handleBookmark = () => {
    setPost({
      ...post,
      isBookmarked: !post.isBookmarked
    });
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const newCommentObj = {
        id: `c${comments.length + 1}`,
        author: 'You',
        position: 'Your Position',
        avatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=Y',
        time: 'Just now',
        content: newComment,
        likes: 0,
        isLiked: false,
      };
      setComments([...comments, newCommentObj]);
      setNewComment('');
    }
  };

  const handleLikeComment = (commentId: string) => {
    setComments(comments.map(comment => 
      comment.id === commentId 
        ? { 
            ...comment, 
            isLiked: !comment.isLiked,
            likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1
          } 
        : comment
    ));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Post Detail */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-4">
            <div className="flex items-start space-x-3">
              <img 
                src={post.avatar} 
                alt={post.author} 
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{post.author}</h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <span>{post.position}</span>
                      <span className="mx-1">•</span>
                      <span>{post.time}</span>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
                <p className="mt-3 text-gray-800">{post.content}</p>
                
                <div className="flex items-center justify-between mt-4 text-gray-500">
                  <div className="flex space-x-4">
                    <button 
                      onClick={handleLike}
                      className={`flex items-center space-x-1 ${post.isLiked ? 'text-blue-600' : 'hover:text-gray-700'}`}
                    >
                      <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-current' : ''}`} />
                      <span>{post.likes}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-gray-700">
                      <MessageCircle className="h-4 w-4" />
                      <span>{post.comments}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-gray-700">
                      <Share className="h-4 w-4" />
                      <span>{post.shares}</span>
                    </button>
                  </div>
                  <button 
                    onClick={handleBookmark}
                    className={`hover:text-gray-700 ${post.isBookmarked ? 'text-blue-600' : ''}`}
                  >
                    <Bookmark className={`h-4 w-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-bold text-gray-900 mb-4">{post.comments} Comments</h3>
          
          {/* Add Comment */}
          <div className="flex items-start space-x-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={2}
              />
              <div className="flex justify-end mt-2">
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className={`px-4 py-1.5 rounded font-medium ${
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

          {/* Comments List */}
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-3">
                <img 
                  src={comment.avatar} 
                  alt={comment.author} 
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{comment.author}</h4>
                        <p className="text-xs text-gray-500">{comment.position}</p>
                      </div>
                      <span className="text-xs text-gray-500">{comment.time}</span>
                    </div>
                    <p className="mt-1 text-gray-800">{comment.content}</p>
                    
                    <div className="flex items-center mt-2 space-x-4">
                      <button 
                        onClick={() => handleLikeComment(comment.id)}
                        className={`flex items-center space-x-1 text-xs ${
                          comment.isLiked ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <Heart className={`h-3 w-3 ${comment.isLiked ? 'fill-current' : ''}`} />
                        <span>{comment.likes}</span>
                      </button>
                      <button className="text-xs text-gray-500 hover:text-gray-700">
                        Reply
                      </button>
                    </div>
                  </div>
                  
                  {/* Reply Form */}
                  {replyingTo === comment.id && (
                    <div className="flex items-start space-x-2 mt-3 ml-4">
                      <div className="flex-1">
                        <textarea
                          value={replyText[comment.id] || ''}
                          onChange={(e) => setReplyText({ ...replyText, [comment.id]: e.target.value })}
                          placeholder="Write a reply..."
                          className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                          rows={2}
                        />
                        <div className="flex justify-end space-x-2 mt-2">
                          <button 
                            onClick={() => setReplyingTo(null)}
                            className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={() => {
                              // Handle reply submission
                              setReplyingTo(null);
                              setReplyText({ ...replyText, [comment.id]: '' });
                            }}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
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
      </div>
    </div>
  );
};

export default PostDetailPage;