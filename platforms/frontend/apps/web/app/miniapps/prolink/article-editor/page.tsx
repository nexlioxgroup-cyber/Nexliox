'use client';

import React, { useState } from 'react';
import { Bold, Italic, Underline, Link, List, Hash, Image, Video, Smile, MoreHorizontal, Save, Eye, Send, User, Calendar, Clock, Eye as EyeIcon, Settings } from 'lucide-react';

// Mock data for editor
const initialContent = `# The Future of AI in Business Operations

Artificial Intelligence is transforming how businesses operate across industries. From automating routine tasks to providing deep insights through data analysis, AI technologies are reshaping the corporate landscape in unprecedented ways.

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

Organizations that invest in AI today will have a significant competitive advantage in the years to come. The key is to start with small, manageable projects and scale up as capabilities and confidence grow.`;

export default function ProLinkArticleEditorPage() {
  const [title, setTitle] = useState('The Future of AI in Business Operations');
  const [content, setContent] = useState(initialContent);
  const [tags, setTags] = useState(['Artificial Intelligence', 'Business Operations', 'Technology']);
  const [newTag, setNewTag] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isPreview, setIsPreview] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handlePublish = () => {
    setIsPublishing(true);
    // Simulate publishing process
    setTimeout(() => {
      setIsPublishing(false);
      alert('Article published successfully!');
    }, 2000);
  };

  const renderContent = (content: string) => {
    const paragraphs = content.split('\n\n');
    return paragraphs.map((paragraph, index) => {
      if (paragraph.startsWith('# ')) {
        return (
          <h1 key={index} className="text-3xl font-bold mt-8 mb-4 text-gray-900">
            {paragraph.substring(2)}
          </h1>
        );
      } else if (paragraph.startsWith('## ')) {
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
        // Handle bold, italic, and other inline formatting
        let processedParagraph = paragraph;
        processedParagraph = processedParagraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        processedParagraph = processedParagraph.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        return (
          <p key={index} className="text-gray-700 mb-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: processedParagraph }} />
        );
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Create Article</h1>
          <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Save className="w-5 h-5" />
              <span>Save Draft</span>
            </button>
            <button 
              onClick={() => setIsPreview(!isPreview)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              <Eye className="w-5 h-5" />
              <span>{isPreview ? 'Edit' : 'Preview'}</span>
            </button>
            <button 
              onClick={handlePublish}
              disabled={isPublishing}
              className={`flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 ${
                isPublishing ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              <Send className="w-5 h-5" />
              <span>{isPublishing ? 'Publishing...' : 'Publish'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          {isPreview ? (
            <div className="p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-6">{title}</h1>
              <div className="prose max-w-none">
                {renderContent(content)}
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <span 
                    key={index} 
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex">
              {/* Main editor */}
              <div className="w-2/3 border-r border-gray-200">
                <div className="p-6">
                  <input
                    type="text"
                    placeholder="Article title"
                    className="w-full text-4xl font-bold text-gray-900 mb-6 focus:outline-none"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  
                  {/* Toolbar */}
                  <div className="flex items-center border-b border-gray-200 pb-4 mb-6">
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Bold className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Italic className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Underline className="w-5 h-5" />
                    </button>
                    <div className="w-px h-6 bg-gray-300 mx-2"></div>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Link className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <List className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Hash className="w-5 h-5" />
                    </button>
                    <div className="w-px h-6 bg-gray-300 mx-2"></div>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Image className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Video className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded">
                      <Smile className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <textarea
                    className="w-full h-96 p-4 focus:outline-none resize-none"
                    placeholder="Write your article here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>
              </div>
              
              {/* Sidebar - Settings and tags */}
              <div className="w-1/3 p-6">
                <div className="mb-8">
                  <h2 className="text-lg font-semibold mb-4">Tags</h2>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Add tag"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                    />
                    <button 
                      onClick={handleAddTag}
                      className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {tags.map((tag, index) => (
                      <div key={index} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
                        {tag}
                        <button 
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 text-blue-800 hover:text-blue-900"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mb-8">
                  <h2 className="text-lg font-semibold mb-4">Visibility</h2>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="visibility"
                        value="public"
                        checked={visibility === 'public'}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="mr-2"
                      />
                      <span>Public - Anyone on the internet can see this article</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="visibility"
                        value="connections"
                        checked={visibility === 'connections'}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="mr-2"
                      />
                      <span>Connections - Only your connections can see this article</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="visibility"
                        value="private"
                        checked={visibility === 'private'}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="mr-2"
                      />
                      <span>Private - Only you can see this article</span>
                    </label>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h2 className="text-lg font-semibold mb-4">Reading Time</h2>
                  <p className="text-gray-700">{Math.ceil(content.split(' ').length / 200)} min read</p>
                </div>
                
                <div>
                  <h2 className="text-lg font-semibold mb-4">Article Stats</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Characters</span>
                      <span className="font-medium">{content.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Words</span>
                      <span className="font-medium">{content.split(' ').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Paragraphs</span>
                      <span className="font-medium">{content.split('\n\n').length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Article Preview</h2>
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
            <div className="ml-4 flex-1">
              <h3 className="font-semibold">{title || 'Article Title'}</h3>
              <p className="text-gray-600 text-sm mt-1">
                {content.substring(0, 100)}{content.length > 100 ? '...' : ''}
              </p>
              <div className="flex items-center mt-2 text-gray-500 text-sm">
                <User className="w-4 h-4 mr-1" />
                <span className="mr-3">Your Name</span>
                <Calendar className="w-4 h-4 mr-1" />
                <span className="mr-3">Today</span>
                <Clock className="w-4 h-4 mr-1" />
                <span>{Math.ceil(content.split(' ').length / 200)} min read</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}