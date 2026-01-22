'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, Reply, Share2 } from 'lucide-react';

interface Comment {
  id: string;
  username: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  liked: boolean;
  replies: Comment[];
}

interface Post {
  id: string;
  username: string;
  avatar: string;
  thumbnail: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

const mockPost: Post = {
  id: '1',
  username: 'johndoe',
  avatar: 'https://via.placeholder.com/40x40',
  thumbnail: 'https://via.placeholder.com/300x300',
  caption: 'Beautiful sunset at the beach! The colors were absolutely breathtaking. #sunset #beach #vacation',
  likes: 2450,
  comments: 42,
  shares: 52,
  timestamp: '4 hours ago',
};

const mockComments: Comment[] = [
  {
    id: '1',
    username: 'janedoe',
    avatar: 'https://via.placeholder.com/30x30',
    text: 'This is amazing! Where was this taken?',
    timestamp: '2h',
    likes: 12,
    liked: false,
    replies: [
      {
        id: '1-1',
        username: 'alexphoto',
        avatar: 'https://via.placeholder.com/30x30',
        text: 'Looks like Maldives to me!',
        timestamp: '1h',
        likes: 5,
        liked: true,
        replies: []
      }
    ]
  },
  {
    id: '2',
    username: 'alexphoto',
    avatar: 'https://via.placeholder.com/30x30',
    text: 'The colors are incredible! Great shot!',
    timestamp: '1h',
    likes: 8,
    liked: true,
    replies: []
  },
  {
    id: '3',
    username: 'sarahdesign',
    avatar: 'https://via.placeholder.com/30x30',
    text: 'Want to visit this place! 😍',
    timestamp: '30m',
    likes: 5,
    liked: false,
    replies: [
      {
        id: '3-1',
        username: 'miketravel',
        avatar: 'https://via.placeholder.com/30x30',
        text: 'It\'s on my bucket list too!',
        timestamp: '20m',
        likes: 3,
        liked: false,
        replies: [
          {
            id: '3-1-1',
            username: 'johndoe',
            avatar: 'https://via.placeholder.com/30x30',
            text: 'You should definitely go!',
            timestamp: '15m',
            likes: 2,
            liked: false,
            replies: []
          }
        ]
      }
    ]
  }
];

export default function PixoraCommentsThreadPage() {
  const [post] = useState<Post>(mockPost);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [commentInput, setCommentInput] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState<{[key: string]: string}>({});

  const handleLike = (commentId: string) => {
    setComments(prevComments => 
      prevComments.map(comment => 
        comment.id === commentId 
          ? { ...comment, liked: !comment.liked, likes: comment.liked ? comment.likes - 1 : comment.likes + 1 } 
          : comment
      )
    );
  };

  const handleReplyLike = (commentId: string, replyId: string) => {
    setComments(prevComments => 
      prevComments.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: comment.replies.map(reply => 
              reply.id === replyId 
                ? { ...reply, liked: !reply.liked, likes: reply.liked ? reply.likes - 1 : reply.likes + 1 } 
                : reply
            )
          };
        }
        return comment;
      })
    );
  };

  const handleAddComment = () => {
    if (commentInput.trim() === '') return;
    
    const newComment: Comment = {
      id: (comments.length + 1).toString(),
      username: 'currentuser',
      avatar: 'https://via.placeholder.com/30x30',
      text: commentInput,
      timestamp: 'Just now',
      likes: 0,
      liked: false,
      replies: []
    };
    
    setComments([newComment, ...comments]);
    setCommentInput('');
  };

  const handleAddReply = (commentId: string) => {
    if (!replyInput[commentId] || replyInput[commentId].trim() === '') return;
    
    const newReply: Comment = {
      id: `${commentId}-${(comments.find(c => c.id === commentId)?.replies.length || 0) + 1}`,
      username: 'currentuser',
      avatar: 'https://via.placeholder.com/30x30',
      text: replyInput[commentId],
      timestamp: 'Just now',
      likes: 0,
      liked: false,
      replies: []
    };
    
    setComments(prevComments => 
      prevComments.map(comment => 
        comment.id === commentId 
          ? { ...comment, replies: [...comment.replies, newReply] } 
          : comment
      )
    );
    
    setReplyInput(prev => ({ ...prev, [commentId]: '' }));
    setReplyingTo(null);
  };

  const renderComments = (commentsList: Comment[], depth = 0) => {
    return commentsList.map((comment) => (
      <div key={comment.id} className={`${depth > 0 ? 'ml-8' : ''} mb-4`}>
        <div className="flex">
          <img 
            src={comment.avatar} 
            alt={comment.username} 
            className="w-8 h-8 rounded-full object-cover mr-2"
          />
          <div className="flex-1">
            <div className="bg-gray-100 rounded-lg px-3 py-2">
              <div className="flex justify-between">
                <span className="font-semibold text-sm mr-2">{comment.username}</span>
                <span className="text-xs text-gray-500">{comment.timestamp}</span>
              </div>
              <p className="text-sm">{comment.text}</p>
            </div>
            <div className="flex items-center text-xs text-gray-500 mt-1">
              <button 
                className="flex items-center mr-4"
                onClick={() => handleLike(comment.id)}
              >
                {comment.liked ? (
                  <Heart className="h-3 w-3 fill-current text-red-500 mr-1" />
                ) : (
                  <Heart className="h-3 w-3 mr-1" />
                )}
                <span>{comment.likes}</span>
              </button>
              <button 
                className="flex items-center mr-4"
                onClick={() => {
                  setReplyingTo(comment.id);
                  setReplyInput(prev => ({ ...prev, [comment.id]: '' }));
                }}
              >
                <Reply className="h-3 w-3 mr-1" />
                <span>Reply</span>
              </button>
              <button className="flex items-center">
                <Share2 className="h-3 w-3 mr-1" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
        
        {replyingTo === comment.id && (
          <div className="flex mt-2 ml-10">
            <input
              type="text"
              value={replyInput[comment.id] || ''}
              onChange={(e) => setReplyInput(prev => ({ ...prev, [comment.id]: e.target.value }))}
              placeholder="Write a reply..."
              className="flex-1 border border-gray-300 rounded-l-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
              onKeyPress={(e) => e.key === 'Enter' && handleAddReply(comment.id)}
            />
            <button 
              onClick={() => handleAddReply(comment.id)}
              className="bg-blue-500 text-white px-3 py-1.5 rounded-r-lg text-sm"
            >
              Post
            </button>
          </div>
        )}
        
        {comment.replies.length > 0 && (
          <div className="mt-2">
            {renderComments(comment.replies, depth + 1)}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Post Preview */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center">
          <img 
            src={post.avatar} 
            alt={post.username} 
            className="w-8 h-8 rounded-full object-cover mr-3"
          />
          <span className="font-semibold text-sm">{post.username}</span>
        </div>
        
        <div className="bg-white border-b border-gray-200 p-4">
          <img 
            src={post.thumbnail} 
            alt="Post" 
            className="w-full aspect-square object-cover rounded"
          />
        </div>

        {/* Post Info */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex space-x-4">
              <button className="text-gray-700">
                <Heart className="h-6 w-6" />
              </button>
              <button className="text-gray-700">
                <MessageCircle className="h-6 w-6" />
              </button>
              <button className="text-gray-700">
                <Send className="h-6 w-6" />
              </button>
            </div>
            <button className="text-gray-700">
              <Bookmark className="h-6 w-6" />
            </button>
          </div>

          {/* Likes Count */}
          <p className="font-semibold text-sm mb-2">{post.likes.toLocaleString()} likes</p>

          {/* Caption */}
          <div className="mb-2">
            <span className="font-semibold text-sm mr-2">{post.username}</span>
            <span className="text-sm">{post.caption}</span>
          </div>

          {/* Timestamp */}
          <p className="text-gray-500 text-xs uppercase">{post.timestamp}</p>
        </div>

        {/* Comments */}
        <div className="bg-white">
          <div className="p-4">
            {renderComments(comments)}
          </div>
          
          {/* Add Comment */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
                onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
              />
              {commentInput.trim() && (
                <button 
                  onClick={handleAddComment}
                  className="ml-2 text-blue-500 font-semibold text-sm"
                >
                  Post
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}