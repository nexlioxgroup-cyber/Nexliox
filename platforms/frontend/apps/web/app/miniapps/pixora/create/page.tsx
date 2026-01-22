'use client';
import React, { useState, useEffect, useRef } from 'react';

export default function CreatePostPage() {
  const [content, setContent] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (confirmation) {
      const t = setTimeout(() => setConfirmation(''), 3000);
      return () => clearTimeout(t);
    }
  }, [confirmation]);

  const submit = () => {
    if (!content.trim()) return;
    setConfirmation('Post created');
    setContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      submit();
    }
  };

  return (
    <main data-testid="pixora-create" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Create Post</h1>
      <div className="border rounded p-4 bg-white">
        <label htmlFor="post-content" className="sr-only">Post content</label>
        <textarea
          id="post-content"
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a caption..."
          className="w-full border rounded p-2 mb-2"
        />
        <input aria-label="upload media" type="file" className="mb-2" />
        <div className="flex items-center justify-between">
          <button onClick={submit} aria-label="publish post" className="px-4 py-2 bg-blue-600 text-white rounded">Post</button>
          <div role="status" aria-live="polite" className="text-sm text-gray-600">{confirmation}</div>
        </div>
      </div>
    </main>
  );
}
