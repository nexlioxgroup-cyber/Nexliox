'use client';
import React, { useState } from 'react';

export default function PixoraPostDetailPage({ params }: { params: { id: string } }) {
  const [liked, setLiked] = useState(false);

  return (
    <main data-testid="pixora-post-detail" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Post Detail — {params.id}</h1>
      <article className="border rounded p-4 bg-white">
        <div className="mb-4">Post content and comments will appear here.</div>
        <div className="flex items-center gap-2">
          <button
            aria-pressed={liked}
            aria-label={liked ? 'unlike' : 'like'}
            onClick={() => setLiked((s) => !s)}
            className="px-3 py-1 rounded border"
          >
            {liked ? 'Liked' : 'Like'}
          </button>
          <button aria-label="comment" className="px-3 py-1 rounded border">Comment</button>
          <button aria-label="share" className="px-3 py-1 rounded border">Share</button>
        </div>
      </article>
    </main>
  );
}
