'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, MapPin } from 'lucide-react';

interface Comment {
  id: string;
  username: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  liked: boolean;
}

interface Post {
  id: string;
  username: string;
  avatar: string;
  image: string;
  caption: string;
  likes: number;
  comments: Comment[];
  shares: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
  location?: string;
}

const mockPost: Post = {
  id: '1',
  username: 'johndoe',
  avatar: 'https://via.placeholder.com/40x40',
  image: 'https://via.placeholder.com/800x800',
  caption: 'Beautiful sunset at the beach! The colors were absolutely breathtaking. #sunset #beach #vacation #travel',
  likes: 2450,
  comments: [
    {
      id: '1',
      username: 'janedoe',
      avatar: 'https://via.placeholder.com/30x30',
      text: 'This is amazing! Where was this taken?',
      timestamp: '2h',
      likes: 12,
      liked: false
    },
    {
      id: '2',
      username: 'alexphoto',
      avatar: 'https://via.placeholder.com/30x30',
      text: 'The colors are incredible! Great shot!',
      timestamp: '1h',
      likes: 8,
      liked: true
    },
    {
      id: '3',
      username: 'sarahdesign',
      avatar: 'https://via.placeholder.com/30x30',
      text: 'Want to visit this place! 😍',
      timestamp: '30m',
      likes: 5,
      liked: false
    }
  ],
  shares: 52,
  timestamp: '4 hours ago',
  liked: false,
  saved: true,
  location: 'Maldives'
};

export default function PixoraPostDetailPage() {
  const [post, setPost] = useState<Post>(mockPost);
  const [commentInput, setCommentInput] = useState('');
  const [activeTab, setActiveTab] = useState('home');

  const handleLike = () => {
    setPost({
      ...post,
      liked: !post.liked,
      likes: post.liked ? post.likes - 1 : post.likes + 1
    });
  };

  const handleSave = () => {
    setPost({
      ...post,
      saved: !post.saved
    });
  };

  const handleCommentLike = (commentId: string) => {
    setPost({
      ...post,
      comments: post.comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, liked: !comment.liked, likes: comment.liked ? comment.likes - 1 : comment.likes + 1 } 
          : comment
      )
    });
  };

  const handleAddComment = () => {
    if (commentInput.trim() === '') return;
    
    const newComment: Comment = {
      id: (post.comments.length + 1).toString(),
      username: 'currentuser',
      avatar: 'https://via.placeholder.com/30x30',
      text: commentInput,
      timestamp: 'Just now',
      likes: 0,
      liked: false
    };
    
    setPost({
      ...post,
      comments: [...post.comments, newComment]
    });
    
    setCommentInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex flex-col md:flex-row">
        {/* Post Image */}
        <div className="md:w-7/12">
          <img 
            src={post.image} 
            alt="Post" 
            className="w-full h-full max-h-[calc(100vh-57px)] object-contain md:object-cover"
          />
        </div>

        {/* Post Details */}
        <div className="md:w-5/12 flex flex-col">
          {/* Post Header */}
          <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img 
                src={post.avatar} 
                alt={post.username} 
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold text-sm">{post.username}</p>
                {post.location && (
                  <p className="text-xs text-gray-500 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" /> {post.location}
                  </p>
                )}
              </div>
            </div>
            <button>
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Post Content */}
          <div className="flex-1 bg-white border-b border-gray-200">
            {/* Post Actions */}
            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                <div className="flex space-x-4">
                  <button 
                    onClick={handleLike}
                    className={post.liked ? 'text-red-500' : 'text-gray-700'}
                  >
                    {post.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
                  </button>
                  <button className="text-gray-700">
                    <MessageCircle className="h-6 w-6" />
                  </button>
                  <button className="text-gray-700">
                    <Send className="h-6 w-6" />
                  </button>
                </div>
                <button 
                  onClick={handleSave}
                  className={post.saved ? 'text-black' : 'text-gray-700'}
                >
                  {post.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
                </button>
              </div>

              {/* Likes Count */}
              <p className="font-semibold text-sm">{post.likes.toLocaleString()} likes</p>

              {/* Caption */}
              <div className="mt-1">
                <span className="font-semibold text-sm mr-2">{post.username}</span>
                <span className="text-sm">{post.caption}</span>
              </div>

              {/* Comments */}
              <button className="text-gray-500 text-sm mt-2">
                View all {post.comments.length} comments
              </button>

              <div className="mt-3 space-y-3">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start">
                    <img 
                      src={comment.avatar} 
                      alt={comment.username} 
                      className="w-6 h-6 rounded-full object-cover mr-2 mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="bg-gray-100 rounded-lg px-3 py-1.5">
                        <span className="font-semibold text-sm mr-2">{comment.username}</span>
                        <span className="text-sm">{comment.text}</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-500 mt-1">
                        <span>{comment.timestamp}</span>
                        <button 
                          className="ml-3"
                          onClick={() => handleCommentLike(comment.id)}
                        >
                          {comment.liked ? (
                            <Heart className="h-3 w-3 fill-current text-red-500" />
                          ) : (
                            <Heart className="h-3 w-3" />
                          )}
                          <span className="ml-1">{comment.likes}</span>
                        </button>
                        <button className="ml-3">Reply</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Timestamp */}
              <p className="text-gray-500 text-xs uppercase mt-4">{post.timestamp}</p>
            </div>
          </div>

          {/* Add Comment */}
          <div className="bg-white p-4">
            <div className="flex items-center">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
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