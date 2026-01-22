'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, Share, Send, Bookmark, User, Calendar, Clock, Eye, MoreHorizontal, ThumbsUp, CheckCircle } from 'lucide-react';

// Mock data for article
const mockArticle = {
  id: 1,
  title: 'The Future of AI in Business Operations',
  author: {
    name: 'Sarah Johnson',
    title: 'Chief Technology Officer',
    company: 'InnovateX Solutions',
    avatar: '/placeholder-avatar.jpg',
    isVerified: true,
  },
  date: 'December 15, 2024',
  readTime: '8 min read',
  views: '12,458',
  content: `Artificial Intelligence is transforming how businesses operate across industries. From automating routine tasks to providing deep insights through data analysis, AI technologies are reshaping the corporate landscape in unprecedented ways.

## The Current State of AI Adoption

According to recent studies, 78% of enterprises are now implementing some form of AI technology in their operations. The most common applications include:

- Customer service automation
- Predictive maintenance
- Supply chain optimization
- Fraud detection
- Personalized marketing

## Impact on Productivity

Organizations that have fully embraced AI report an average productivity increase of 40%. This is primarily due to the automation of repetitive tasks, allowing employees to focus on higher-value activities that require creativity and strategic thinking.

## Challenges and Considerations

Despite the benefits, implementing AI comes with challenges:

1. **Data Privacy**: Ensuring customer data is protected
2. **Integration**: Connecting AI systems with existing infrastructure
3. **Skills Gap**: Finding talent with the right AI expertise
4. **Ethical Concerns**: Ensuring AI decisions are fair and unbiased

## The Road Ahead

The future of AI in business operations looks promising. As technology continues to advance, we can expect even more sophisticated applications that will further enhance efficiency and decision-making processes.

Organizations that invest in AI today will have a significant competitive advantage in the years to come. The key is to start with small, manageable projects and scale up as capabilities and confidence grow.`,
  tags: ['Artificial Intelligence', 'Business Operations', 'Technology', 'Innovation', 'Automation'],
  likes: 245,
  comments: 32,
  shares: 18,
  isLiked: false,
  isBookmarked: true,
  relatedArticles: [
    {
      id: 2,
      title: 'Machine Learning Trends in 2024',
      author: 'Michael Chen',
      readTime: '6 min read',
    },
    {
      id: 3,
      title: 'How Automation is Changing the Workplace',
      author: 'David Wilson',
      readTime: '5 min read',
    },
    {
      id: 4,
      title: 'The Ethics of AI in Business',
      author: 'Emma Rodriguez',
      readTime: '7 min read',
    },
  ],
  commentsList: [
    {
      id: 1,
      author: {
        name: 'Alex Thompson',
        title: 'Product Manager',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Great insights! I especially agree with your point about starting with small projects. Our company implemented a simple chatbot first before moving to more complex systems.',
      time: '2 hours ago',
      likes: 5,
      isLiked: false,
    },
    {
      id: 2,
      author: {
        name: 'Maria Garcia',
        title: 'Data Scientist',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'The statistics you mentioned are compelling. Do you have any data on ROI for AI implementations?',
      time: '4 hours ago',
      likes: 12,
      isLiked: true,
    },
  ],
};

export default function ProLinkArticleReaderPage() {
  const [article, setArticle] = useState(mockArticle);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(mockArticle.commentsList);

  const handleLike = () => {
    setArticle({
      ...article,
      isLiked: !article.isLiked,
      likes: article.isLiked ? article.likes - 1 : article.likes + 1,
    });
  };

  const handleBookmark = () => {
    setArticle({
      ...article,
      isBookmarked: !article.isBookmarked,
    });
  };

  const handleCommentLike = (commentId: number) => {
    setComments(comments.map(comment => 
      comment.id === commentId 
        ? { ...comment, isLiked: !comment.isLiked, likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1 } 
        : comment
    ));
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const newCommentObj = {
        id: comments.length + 1,
        author: {
          name: 'You',
          title: 'Your Title',
          avatar: '/placeholder-avatar.jpg',
        },
        content: newComment,
        time: 'Just now',
        likes: 0,
        isLiked: false,
      };
      setComments([newCommentObj, ...comments]);
      setNewComment('');
      setArticle({
        ...article,
        comments: article.comments + 1,
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  // Function to render content with markdown-like formatting
  const renderContent = (content: string) => {
    const paragraphs = content.split('\n\n');
    return paragraphs.map((paragraph, index) => {
      if (paragraph.startsWith('## ')) {
        return (
          <h2 key={index} className="text-2xl font-bold mt-8 mb-4 text-gray-900">
            {paragraph.substring(3)}
          </h2>
        );
      } else if (paragraph.startsWith('1. ') || paragraph.startsWith('- ')) {
        const listItems = paragraph.split('\n').filter(item => item.trim() !== '');
        if (paragraph.startsWith('1. ')) {
          return (
            <ol key={index} className="list-decimal pl-6 mt-4 space-y-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="text-gray-700">{item.substring(3)}</li>
              ))}
            </ol>
          );
        } else {
          return (
            <ul key={index} className="list-disc pl-6 mt-4 space-y-2">
              {listItems.map((item, idx) => (
                <li key={idx} className="text-gray-700">{item.substring(2)}</li>
              ))}
            </ul>
          );
        }
      } else {
        return (
          <p key={index} className="text-gray-700 mb-4 leading-relaxed">
            {paragraph}
          </p>
        );
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Article header */}
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">{article.title}</h1>
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
              <div className="ml-4">
                <div className="flex items-center">
                  <h2 className="font-semibold text-lg">{article.author.name}</h2>
                  {article.author.isVerified && (
                    <CheckCircle className="w-5 h-5 text-blue-600 ml-1" />
                  )}
                </div>
                <p className="text-gray-600">{article.author.title} at {article.author.company}</p>
              </div>
            </div>
            <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center text-gray-600 space-x-6 mb-8">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              <span>{article.date}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span>{article.readTime}</span>
            </div>
            <div className="flex items-center">
              <Eye className="w-4 h-4 mr-1" />
              <span>{article.views} views</span>
            </div>
          </div>
          
          <div className="prose max-w-none">
            {renderContent(article.content)}
          </div>
          
          <div className="mt-8 flex flex-wrap gap-2">
            {article.tags.map((tag, index) => (
              <span 
                key={index} 
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        
        {/* Article actions */}
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <div className="flex justify-between items-center">
            <div className="flex space-x-6">
              <button 
                onClick={handleLike}
                className={`flex items-center space-x-2 ${
                  article.isLiked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Heart className={`w-6 h-6 ${article.isLiked ? 'fill-current' : ''}`} />
                <span>{article.likes}</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <MessageCircle className="w-6 h-6" />
                <span>{article.comments}</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <Share className="w-6 h-6" />
                <span>{article.shares}</span>
              </button>
            </div>
            <button 
              onClick={handleBookmark}
              className={`flex items-center space-x-2 ${
                article.isBookmarked ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Bookmark className={`w-6 h-6 ${article.isBookmarked ? 'fill-current' : ''}`} />
              <span>Save</span>
            </button>
          </div>
        </div>
        
        {/* Related articles */}
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">More from the author</h2>
          <div className="space-y-4">
            {article.relatedArticles.map(related => (
              <div key={related.id} className="flex justify-between items-center border-b border-gray-100 pb-4 last:border-b-0">
                <div>
                  <h3 className="font-medium hover:text-blue-600 cursor-pointer">{related.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{related.author} • {related.readTime}</p>
                </div>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Read</button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Comments section */}
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-6">Comments ({article.comments})</h2>
          
          {/* Add comment */}
          <div className="flex mb-8">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10 mr-4" />
            <div className="flex-1">
              <textarea
                placeholder="Add to the discussion"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <div className="flex justify-end mt-3">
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
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">Reply</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}